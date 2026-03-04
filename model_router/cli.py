#!/usr/bin/env python3
"""
Model Router CLI - 超轻量命令行工具
快速测试和批量处理任务
"""

import os
import sys
import json
from model_router import ModelRouter

def main():
    api_key = os.getenv("DASHSCOPE_API_KEY")
    if not api_key:
        print("❌ 请先设置：export DASHSCOPE_API_KEY=your_api_key")
        sys.exit(1)
    
    router = ModelRouter(api_key)
    
    # 检查是否有参数
    if len(sys.argv) > 1:
        prompt = ' '.join(sys.argv[1:])
        try:
            response = router.complete_request(prompt)
            print(response)
        except Exception as e:
            print(f"❌ {e}", file=sys.stderr)
            sys.exit(1)
    else:
        print("🎯 Model Router CLI\n使用方式:")
        print("  python cli.py '你的问题'     # 单条请求")
        print("  cat tasks.txt | python cli.py  # 批量处理")
        print("\n示例:")
        print('  python cli.py "总结这篇文章：...'')

if __name__ == "__main__":
    main()
