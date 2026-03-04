# 🎯 智能模型路由系统

## 🚀 快速开始

### 1️⃣ 设置 API Key
```bash
export DASHSCOPE_API_KEY=sk-f68e5d51979c4284816997d83c272c47
```

### 2️⃣ 运行脚本
```bash
cd /home/admin/openclaw/workspace/model_router
python3 model_router.py
```

### 3️⃣ 使用方式
- **直接对话**：输入问题即可
- **检查配额**：输入 `quota` 查看各模型剩余额度
- **自定义指令**：输入 `prompt:你的系统提示词` 设置 system prompt
- **退出**：输入 `quit`

## 📦 集成到你的代码

```python
from model_router import ModelRouter

router = ModelRouter("your-api-key")
response = router.complete_request("帮我写个 Python 函数")
print(response)
```

## ⚙️ 配置说明

编辑 `config.py` 可以修改：
- **AVAILABLE_MODELS**: 调整模型优先级顺序
- **TIMEOUT**: 请求超时时间（秒）
- **QUOTA_CHECK_INTERVAL**: 配额检测间隔（分钟）

## 🔍 工作原理

1. **按优先级检测**：依次检查 qwen-turbo → qwen-plus → qwen-max...
2. **自动切换**：发现当前模型额度耗尽时，自动切换到下一个可用模型
3. **本地缓存**：记录每个模型的配额状态，避免重复检测
4. **无缝体验**：你不需要关心用了哪个模型，它会自动处理

## 📊 状态文件

脚本会在当前目录生成 `model_status.json`，记录：
- 每个模型的最后检测时间
- 配额是否充足
- 可用于跨会话共享状态

## ⚠️ 注意事项

1. **API Key 安全**：不要提交到 Git，建议用环境变量
2. **免费额度限制**：某些模型可能额度极少（如 < 10 次），需密切监控
3. **性能差异**：qwen-turbo 最快但质量略低，qwen-max 最慢但最强

---

_由 OpenClaw 助手生成 🤖_
