#!/usr/bin/env python3
"""
Model Router API Server
把智能模型路由系统变成一个 REST API 服务
"""

import os
import json
import logging
from flask import Flask, request, jsonify
from model_router import ModelRouter

# 配置日志
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)

# 初始化路由
try:
    api_key = os.getenv("DASHSCOPE_API_KEY")
    if not api_key:
        raise ValueError("请设置 DASHSCOPE_API_KEY 环境变量")
    
    router = ModelRouter(api_key)
    logger.info("✅ Model Router 初始化成功")
except Exception as e:
    logger.error(f"❌ 初始化失败：{e}")
    router = None

@app.route('/health', methods=['GET'])
def health():
    """健康检查接口"""
    return jsonify({"status": "ok", "model_count": len(router.model_status)})

@app.route('/check-quota', methods=['GET'])
def check_quota():
    """检查所有模型的配额"""
    try:
        quotas = router.get_all_quotas()
        return jsonify(quotas)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/chat', methods=['POST'])
def chat():
    """主对话接口"""
    data = request.get_json()
    prompt = data.get('prompt', '')
    system_prompt = data.get('system_prompt')
    
    if not prompt:
        return jsonify({"error": "缺少 prompt 参数"}), 400
    
    try:
        response = router.complete_request(prompt, system_prompt)
        return jsonify({
            "success": True,
            "content": response
        })
    except Exception as e:
        return jsonify({
            "success": False,
            "error": str(e)
        }), 500

@app.route('/', methods=['GET'])
def index():
    """文档首页"""
    return jsonify({
        "name": "Model Router API",
        "version": "1.0",
        "endpoints": {
            "/health": "健康检查",
            "/check-quota": "检查所有模型配额",
            "/chat": "发送对话请求 (POST JSON)"
        },
        "usage": {
            "POST /chat": {
                "body": {"prompt": "你的问题", "system_prompt": "可选的系统指令"},
                "example": {"prompt": "你好", "system_prompt": "你是一个 helpful 助手"}
            }
        }
    })

if __name__ == '__main__':
    print("\n🚀 Model Router API Server 启动中...")
    print("访问 http://localhost:5000 查看文档")
    print("Ctrl+C 退出\n")
    app.run(host='0.0.0.0', port=5000, debug=False)
