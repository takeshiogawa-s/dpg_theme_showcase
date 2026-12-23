"""pid.yaml の画面に、処理を付けた例。1次遅れの対象をPIDで動かして、応答をグラフに描く。

使い方: python examples/pid_app.py
"""
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))

import dearpygui.dearpygui as dpg

import dpg_yaml

LENGTH = 300  # グラフに残す点の数
history = {"time": [], "target": [], "value": [], "output": []}
state = {"time": 0.0, "value": 0.0, "integral": 0.0, "error": 0.0, "running": True}


def on_apply(sender, app_data, user_data):
    state["running"] = True


def on_reset(sender, app_data, user_data):
    for tag, value in (("num_kp", 1.2), ("num_ki", 0.35), ("num_kd", 0.08)):
        dpg.set_value(tag, value)
    state["integral"] = 0.0


def on_emergency(sender, app_data, user_data):
    state["running"] = False


def update():
    """毎フレーム呼ばれる。入力欄の値は、その場で読み取る。"""
    step = max(dpg.get_value("num_cycle"), 1) / 1000
    target, limit = dpg.get_value("sld_target"), dpg.get_value("num_limit")
    error, output = target - state["value"], 0.0
    if state["running"]:
        integral = state["integral"] + error * step
        raw = (
            dpg.get_value("num_kp") * error
            + dpg.get_value("num_ki") * integral
            + dpg.get_value("num_kd") * (error - state["error"]) / step
        )
        output = min(max(raw, 0), limit)
        if output == raw or not dpg.get_value("chk_windup"):
            state["integral"] = integral
    state["error"] = error
    state["value"] += (output - state["value"]) * step / 0.5
    state["time"] += step

    for name, value in (
        ("time", state["time"]), ("target", target), ("value", state["value"]), ("output", output),
    ):
        history[name] = [*history[name], value][-LENGTH:]
    dpg.set_value("plt_response_s1", [history["time"], history["target"]])
    dpg.set_value("plt_response_s2", [history["time"], history["value"]])
    dpg.set_value("plt_output_s1", [history["time"], history["output"]])
    for axis in ("plt_response_x", "plt_response_y", "plt_output_x", "plt_output_y"):
        dpg.fit_axis_data(axis)


if __name__ == "__main__":
    dpg_yaml.run(HERE / "pid.yaml", sys.modules[__name__], update)
