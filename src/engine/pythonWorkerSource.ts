/**
 * Python spouštěcí skript uvnitř Pyodide.
 * Definován jako samostatný řetězec a vložen přes JSON.stringify, aby nedocházelo
 * k dvojitému escapování zpětných lomítek v inline Web Workeru.
 */
export const PYTHON_RUNNER_BOOTSTRAP = [
  'import builtins',
  'import io',
  'import sys',
  'import traceback',
  '',
  'def __academy_run(student_code, stdin_text, echo_prompt, test_code):',
  '    lines = stdin_text.splitlines() if stdin_text else []',
  '    input_idx = [0]',
  '    stdout_buf = io.StringIO()',
  '    stderr_buf = io.StringIO()',
  '',
  '    def custom_input(prompt=""):',
  '        if echo_prompt and prompt:',
  '            stdout_buf.write(str(prompt))',
  '        if input_idx[0] >= len(lines):',
  '            raise EOFError("Nezbývá žádný další vstup pro funkci input().")',
  '        value = lines[input_idx[0]]',
  '        input_idx[0] += 1',
  '        if echo_prompt:',
  '            stdout_buf.write(value + "\\n")',
  '        return value',
  '',
  '    orig_stdout = sys.stdout',
  '    orig_stderr = sys.stderr',
  '    orig_input = builtins.input',
  '    sys.stdout = stdout_buf',
  '    sys.stderr = stderr_buf',
  '    builtins.input = custom_input',
  '',
  '    namespace = {"__name__": "__main__"}',
  '    error_text = None',
  '',
  '    try:',
  '        compiled = compile(student_code, "<student.py>", "exec")',
  '        exec(compiled, namespace)',
  '        if test_code:',
  '            test_stdout = io.StringIO()',
  '            sys.stdout = test_stdout',
  '            compiled_test = compile(test_code, "<test.py>", "exec")',
  '            exec(compiled_test, namespace)',
  '            stdout_buf = test_stdout',
  '    except SyntaxError as exc:',
  '        tb_lines = traceback.format_exception_only(type(exc), exc)',
  '        loc = f\'  File "{exc.filename}", line {exc.lineno}\\n\' if exc.lineno else ""',
  '        src_line = f"    {exc.text.rstrip()}\\n" if exc.text else ""',
  '        error_text = (loc + src_line + "".join(tb_lines)).strip()',
  '    except BaseException as exc:',
  '        tb = exc.__traceback__',
  '        while tb is not None and tb.tb_frame.f_code.co_filename not in ("<student.py>", "<test.py>"):',
  '            tb = tb.tb_next',
  '        error_text = "".join(traceback.format_exception(type(exc), exc, tb)).strip()',
  '    finally:',
  '        sys.stdout = orig_stdout',
  '        sys.stderr = orig_stderr',
  '        builtins.input = orig_input',
  '',
  '    return {',
  '        "stdout": stdout_buf.getvalue(),',
  '        "stderr": stderr_buf.getvalue(),',
  '        "error": error_text,',
  '    }',
].join('\n');

/**
 * Zdrojový kód inline ES Module Web Workeru s Pyodide v0.28.2 (CPython ve WebAssembly).
 * Běží izolovaně mimo hlavní vlákno, takže lze kdykoli bezpečně ukončit pomocí worker.terminate().
 */
export const PYTHON_WORKER_SOURCE = `
import { loadPyodide } from "https://cdn.jsdelivr.net/pyodide/v0.28.2/full/pyodide.mjs";

const RUNNER_BOOTSTRAP = ${JSON.stringify(PYTHON_RUNNER_BOOTSTRAP)};

let pyodidePromise = null;
let runnerInitialized = false;

async function ensurePyodide() {
  if (!pyodidePromise) {
    self.postMessage({ type: "status", status: "loading" });
    pyodidePromise = loadPyodide({
      indexURL: "https://cdn.jsdelivr.net/pyodide/v0.28.2/full/",
    }).then((py) => {
      self.postMessage({ type: "status", status: "ready" });
      return py;
    }).catch((err) => {
      pyodidePromise = null;
      throw err;
    });
  }
  return pyodidePromise;
}

self.onmessage = async (event) => {
  const msg = event.data;
  if (!msg || !msg.type) return;

  if (msg.type === "init") {
    try {
      const py = await ensurePyodide();
      if (!runnerInitialized) {
        py.runPython(RUNNER_BOOTSTRAP);
        runnerInitialized = true;
      }
      self.postMessage({ type: "ready" });
    } catch (err) {
      self.postMessage({
        type: "init_error",
        error: String(err && err.message ? err.message : err),
      });
    }
    return;
  }

  if (msg.type === "run") {
    const { id, code, stdin = "", echoPrompt = true, testCode = "" } = msg;
    try {
      const py = await ensurePyodide();
      if (!runnerInitialized) {
        py.runPython(RUNNER_BOOTSTRAP);
        runnerInitialized = true;
      }

      self.postMessage({ type: "started", id });
      const startTime = performance.now();

      const runner = py.globals.get("__academy_run");
      const pyResult = runner(code, stdin, Boolean(echoPrompt), testCode);
      const jsResult = pyResult.toJs({ dict_converter: Object.fromEntries });
      pyResult.destroy();
      runner.destroy();

      const durationMs = Math.round(performance.now() - startTime);
      self.postMessage({
        type: "result",
        id,
        stdout: jsResult.stdout || "",
        stderr: jsResult.stderr || "",
        error: jsResult.error || null,
        durationMs,
      });
    } catch (err) {
      self.postMessage({
        type: "result",
        id,
        stdout: "",
        stderr: "",
        error: "Chyba při spuštění Python prostředí: " + String(err && err.message ? err.message : err),
        durationMs: 0,
      });
    }
  }
};
`;
