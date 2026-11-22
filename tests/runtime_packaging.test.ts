import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync, existsSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync, spawnSync } from "node:child_process";
const root = fileURLToPath(new URL("../../", import.meta.url));

test("runtime: extracted package keeps Herdr runtime and launches plain pi without pi-profile", () => {
  const dir = mkdtempSync(path.join(tmpdir(), "herdr runtime spaces "));
  try {
    const packed = JSON.parse(execFileSync("npm", ["pack", "--json", "--ignore-scripts", "--pack-destination", dir], { cwd: root, encoding: "utf8" }));
    execFileSync("tar", ["-xzf", path.join(dir, packed[0].filename), "-C", dir]);
    const scripts = path.join(dir, "package/skills/subagent-herdr-supervision/scripts");
    for (const name of ["herdr-worker.sh", "pi-worker-runtime.sh", "herdr_agent_observation_lib.sh"]) assert.ok(existsSync(path.join(scripts, name)), name);
    assert.equal(existsSync(path.join(scripts, "pi-profile.sh")), false, "profile manager must not ship in extension");
    assert.ok(statSync(path.join(scripts, "herdr-worker.sh")).mode & 0o111, "packed worker entrypoint must remain executable");
    const home = path.join(dir, "home"), bin = path.join(dir, "bin"), cwd = path.join(dir, "unrelated cwd"), capture = path.join(dir, "capture");
    for (const d of [home, bin, cwd]) mkdirSync(d);
    writeFileSync(path.join(bin, "pi"), `#!/bin/bash\nif [[ " $* " == *" --list-models "* ]]; then printf 'test model\\n'; else printf '%s\\n' "$PI_CODING_AGENT_DIR" "$PI_WRITE_GUARD_DIRS" "$@" > "$CAPTURE"; fi\n`, { mode: 0o755 });
    const env: NodeJS.ProcessEnv = { ...process.env, HOME: home, PATH: `${bin}:/usr/bin:/bin`, CAPTURE: capture, PI_WORKER_DEFAULT_MODEL: "test/model:off" };
    delete env.PI_WORKER_PROFILE; delete env.PI_CODING_AGENT_DIR; delete env.PI_SUBAGENT_RUNTIME_DIR;
    const run = (mode: string, changes: Record<string,string> = {}, extraFlags: string[] = []) => spawnSync("/bin/bash", [path.join(scripts, "herdr-worker.sh"), "--mode", mode, ...extraFlags, "--"], { cwd, env: { ...env, ...changes }, encoding: "utf8" });
    const direct = path.join(home, ".pi/agent");
    mkdirSync(path.join(direct, "extensions"), { recursive: true });
    writeFileSync(path.join(direct, "extensions/herdr-agent-state.ts"), "// fixture");

    let r = run("editable"); assert.equal(r.status, 0, r.stderr);
    let args = readFileSync(capture, "utf8");
    assert.ok(args.includes(path.join(scripts, "../../../index.ts")), "self-extension must load from the package root index.ts so Pi labels it by package name");
    assert.ok(existsSync(path.join(scripts, "../../../index.ts")), "package root index.ts entry must ship");
    assert.ok(!args.includes("https://github.com/cgint/pi-subagent-herdr"));
    assert.ok(!args.includes("--dm-read=1"));
    assert.ok(args.includes(`${direct}/extensions/herdr-agent-state.ts`));

    r = run("editable", {}, ["--append-system-prompt", "You are a subagent."]); assert.equal(r.status, 0, r.stderr);
    args = readFileSync(capture, "utf8"); assert.match(args, /--append-system-prompt\nYou are a subagent\./);
    const rDup = run("editable", {}, ["--append-system-prompt", "a", "--append-system-prompt", "b"]); assert.equal(rDup.status, 2);

    r = run("readonly"); assert.equal(r.status, 0, r.stderr);
    args = readFileSync(capture, "utf8"); assert.ok(args.startsWith("\n.\n"));
    assert.match(args, /--dm-read=1/); assert.match(args, /read,bash,grep,find,ls/);

    // Explicit PI_CODING_AGENT_DIR override derives the reporter from that directory.
    const customAgent = path.join(dir, "custom-agent");
    mkdirSync(path.join(customAgent, "extensions"), { recursive: true });
    writeFileSync(path.join(customAgent, "extensions/herdr-agent-state.ts"), "// custom");
    r = run("editable", { PI_CODING_AGENT_DIR: customAgent }); assert.equal(r.status, 0, r.stderr);
    args = readFileSync(capture, "utf8");
    assert.ok(args.startsWith(`${customAgent}\n.\n`));
    assert.ok(args.includes(`${customAgent}/extensions/herdr-agent-state.ts`));

    // Transition compatibility: PI_WORKER_PROFILE=default is accepted; named values are rejected.
    r = run("editable", { PI_WORKER_PROFILE: "default" }); assert.equal(r.status, 0, r.stderr);
    assert.ok(readFileSync(capture, "utf8").startsWith("\n.\n"));
    r = run("editable", { PI_WORKER_PROFILE: "minimal" }); assert.equal(r.status, 2); assert.match(r.stderr, /Pi profiles have been removed/);
    r = run("editable", { PI_WORKER_PROFILE: "partner" }); assert.equal(r.status, 2); assert.match(r.stderr, /Pi profiles have been removed/);
    r = run("editable", { PI_WORKER_PROFILE: "--update-all" }); assert.equal(r.status, 2); assert.match(r.stderr, /Pi profiles have been removed/);

    // Even if a legacy pi-profile binary exists on PATH, it must never be invoked.
    writeFileSync(path.join(bin, "pi-profile"), `#!/bin/bash\nexit 83\n`, { mode: 0o755 });
    r = run("readonly"); assert.equal(r.status, 0, r.stderr);

    r = run("editable", { PI_WORKER_DEFAULT_MODEL: "invalid" }); assert.equal(r.status, 2); assert.match(r.stderr, /invalid PI_WORKER_DEFAULT_MODEL/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
