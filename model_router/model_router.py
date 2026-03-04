#!/usr/bin/env python3
"""
智能模型路由系统 v1.0
自动检测配额并切换可用模型

使用方法：
1. 设置环境变量 export DASHSCOPE_API_KEY=你的 api key
2. python model_router.py
"""

import os
import sys
import json
import time
from datetime import datetime, timedelta
from typing import List, Dict, Optional
import requests

# 加载配置
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from config import AVAILABLE_MODELS, TIMEOUT, QUOTA_CHECK_INTERVAL

class ModelRouter:
    def __init__(self, api_key: str):
        self.api_key = api_key
        self.base_url = "https://dashscope.aliyuncs.com/api/v1/services/aigc/text-generation/generation"
        self.current_model_idx = 0
        
        # 状态记录
        self.status_file = "model_status.json"
        self.model_status = self._load_status()
        self.last_quota_check = None
        
    def _load_status(self) -> Dict:
        """加载本地状态文件"""
        if os.path.exists(self.status_file):
            with open(self.status_file, 'r') as f:
                return json.load(f)
        return {"last_update": None}
    
    def _save_status(self):
        """保存状态到文件"""
        self.model_status["last_update"] = datetime.now().isoformat()
        with open(self.status_file, 'w') as f:
            json.dump(self.model_status, f, indent=2)
    
    def check_quota(self, model: str) -> bool:
        """检查模型是否还有免费额度"""
        # 如果缓存中显示不可用且未超过检查间隔，直接返回 False
        if (self.last_quota_check and 
            datetime.now() - self.last_quota_check < timedelta(minutes=QUOTA_CHECK_INTERVAL)):
            if not self.model_status.get(model, {}).get("available", True):
                return False
        
        try:
            payload = {
                "model": model,
                "input": {"messages": [{"role": "user", "content": "test"}]},
                "parameters": {"max_tokens": 1}
            }
            headers = {
                "Authorization": f"Bearer {self.api_key}",
                "Content-Type": "application/json"
            }
            response = requests.post(self.base_url, json=payload, headers=headers, timeout=5)
            
            # 403 或 429 表示配额用完
            if response.status_code in [403, 429]:
                self.model_status[model] = {"available": False, "tested_at": datetime.now().isoformat()}
                print(f"❌ {model} 额度已用完")
                self._save_status()
                return False
            
            # 其他错误先标记为不可用
            if response.status_code != 200:
                print(f"⚠️ {model} 测试失败 ({response.status_code})")
                return False
            
            # 成功说明有额度
            self.model_status[model] = {"available": True, "tested_at": datetime.now().isoformat()}
            print(f"✅ {model} 额度充足")
            self._save_status()
            return True
            
        except Exception as e:
            print(f"❌ 检查 {model} 出错：{e}")
            return False
    
    def get_all_quotas(self) -> Dict[str, bool]:
        """并行检查所有模型的配额"""
        print("\n🔍 开始检测所有模型配额...\n")
        results = {}
        
        for model in AVAILABLE_MODELS:
            results[model] = self.check_quota(model)
        
        self.last_quota_check = datetime.now()
        return results
    
    def get_available_model(self) -> Optional[str]:
        """按优先级找到第一个可用的模型"""
        available_models = [m for m in AVAILABLE_MODELS if self.check_quota(m)]
        
        if not available_models:
            print("\n⚠️ ⚠️ 所有模型额度都已用完！⚠️ ⚠️\n")
            return None
        
        # 从可用模型中选择（优先使用当前索引的，如果没有则选第一个）
        for i, model in enumerate(AVAILABLE_MODELS):
            if self.check_quota(model):
                self.current_model_idx = i
                return model
        
        return available_models[0]
    
    def complete_request(self, prompt: str, system_prompt: str = None) -> str:
        """发送请求，自动切换可用模型"""
        model = self.get_available_model()
        if not model:
            raise RuntimeError("无可用模型")
        
        messages = [{"role": "system", "content": system_prompt}] if system_prompt else []
        messages.append({"role": "user", "content": prompt})
        
        attempt = 0
        max_attempts = len(AVAILABLE_MODELS)
        
        while attempt < max_attempts:
            try:
                payload = {
                    "model": model,
                    "input": {"messages": messages},
                    "parameters": {
                        "result_format": "message"
                    }
                }
                headers = {
                    "Authorization": f"Bearer {self.api_key}",
                    "Content-Type": "application/json"
                }
                
                response = requests.post(
                    self.base_url, 
                    json=payload, 
                    headers=headers, 
                    timeout=TIMEOUT
                )
                
                if response.status_code == 200:
                    result = response.json()
                    content = result.get("output", {}).get("text", "")
                    print(f"\n💡 使用模型：{model}\n")
                    return content.strip()
                
                # 处理错误码
                if response.status_code in [403, 429]:
                    print(f"⚠️ {model} 配额耗尽，尝试下一个...")
                    self.model_status[model] = {"available": False, "tested_at": datetime.now().isoformat()}
                    # 移除当前模型，换一个
                    idx = AVAILABLE_MODELS.index(model)
                    if idx + 1 < len(AVAILABLE_MODELS):
                        model = AVAILABLE_MODELS[idx + 1]
                    else:
                        raise RuntimeError("所有模型配额都用完了")
                
                else:
                    raise Exception(f"HTTP {response.status_code}: {response.text[:200]}")
                    
            except Exception as e:
                print(f"❌ 请求失败：{e}")
                attempt += 1
                if attempt >= max_attempts:
                    raise
        
        raise RuntimeError("所有尝试都失败了")

def main():
    """命令行交互模式"""
    # 获取 API Key
    api_key = os.getenv("DASHSCOPE_API_KEY")
    if not api_key:
        print("❌ 请先设置环境变量：export DASHSCOPE_API_KEY=your_api_key")
        sys.exit(1)
    
    router = ModelRouter(api_key)
    
    print("\n" + "="*50)
    print("🎯 智能模型路由系统")
    print("="*50)
    print(f"\n可用模型：{len(AVAILABLE_MODELS)} 个")
    print(f"优先级：{' → '.join([m.split('-')[0][:8] for m in AVAILABLE_MODELS])}")
    print("\n输入 'quit' 退出")
    print("输入 'quota' 检查所有模型配额")
    print("输入 'prompt:' + 内容 来设置自定义 system prompt\n")
    
    system_prompt = None
    
    while True:
        try:
            user_input = input("\n📝 > ").strip()
            
            if user_input.lower() == "quit":
                break
            
            if user_input.lower() == "quota":
                quotas = router.get_all_quotas()
                available = [m for m, ok in quotas.items() if ok]
                unavailable = [m for m, ok in quotas.items() if not ok]
                
                print(f"\n🟢 可用 ({len(available)}): {', '.join(available)}")
                print(f"🔴 不可用 ({len(unavailable)}): {', '.join(unavailable)}\n")
                continue
            
            if user_input.startswith("prompt:"):
                system_prompt = user_input[7:].strip()
                print(f"✅ System prompt 已更新")
                continue
            
            if not user_input:
                continue
            
            print("⏳ 正在生成回答...\n")
            answer = router.complete_request(user_input, system_prompt)
            print(f"{answer}\n")
            
        except KeyboardInterrupt:
            break
        except Exception as e:
            print(f"❌ 错误：{e}\n")

def test_import():
    """导入模块时的测试函数"""
    print("🔧 测试运行...")
    api_key = os.getenv("DASHSCOPE_API_KEY")
    if not api_key:
        print("⚠️ 未找到 API Key，无法完整测试")
        return
    
    router = ModelRouter(api_key)
    router.get_all_quotas()

if __name__ == "__main__":
    # 如果是作为模块导入，执行测试
    if '__main__' == '__main__':
        main()
