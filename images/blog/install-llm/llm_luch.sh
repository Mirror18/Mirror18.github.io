#!/bin/bash
# 确保激活conda环境
PYTHON_PATH="/opt/llm-venv/bin/python"
if [ ! -f "$PYTHON_PATH" ]; then
    echo "错误：未找到conda环境的python解释器：$PYTHON_PATH"
    exit 1
fi

# 0. 先杀死所有残留的FastChat进程（避免端口占用）
pkill -9 -f "fastchat.serve"
sleep 2

# 1. 启动FastChat控制器（后台运行，端口21003）
echo "启动控制器..."
python -m fastchat.serve.controller --host 127.0.0.1 --port 21003 > /tmp/llm-controller.log 2>&1 &
sleep 8  # Kali下延长等待时间，确保控制器完全启动

# 2. 启动模型Worker（加载gpt2-small，端口21004，纯CPU）
echo "启动模型Worker（加载gpt2-small）..."
python -m fastchat.serve.model_worker \
--model-path /opt/llm-models/gpt2-small \
--controller-address http://127.0.0.1:21003 \
--port 21004 \
--host 127.0.0.1 \
--worker-address http://127.0.0.1:21004 \
--device cpu \
 > /tmp/llm-model-worker.log 2>&1 &
sleep 15  # 延长等待，确保模型加载+注册完成（Kali CPU慢）

# 3. 启动OpenAI兼容API服务（端口21005）
echo "启动OpenAI API服务..."
python -m fastchat.serve.openai_api_server \
--host 127.0.0.1 \
--controller-address http://127.0.0.1:21003 \
--port 21005 > /tmp/llm-api-server.log 2>&1 &
sleep 5

# 4. 验证模型API是否可用
echo "验证模型列表..."
curl -s http://127.0.0.1:21005/v1/models

# 5. 输出日志查看提示
echo -e "\n=== 日志查看命令 ==="
echo "控制器日志：cat /tmp/llm-controller.log"
echo "Worker日志：cat /tmp/llm-model-worker.log"
echo "API服务日志：cat /tmp/llm-api-server.log"
