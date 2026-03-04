# Model Router Config
# ====================
# 按优先级排列的模型列表（从便宜到昂贵）
# 可以随意增删改

AVAILABLE_MODELS = [
    "qwen-turbo",           # ⚡ 最快速，最便宜 - 适合日常对话
    "qwen-plus",            # 🎯 性价比最佳 - 通用场景推荐
    "qwen-max",             # 🏆 最强性能 - 复杂任务用
    "qwen-long",            # 📜 长文本 - 文档分析
    "qwen-vl-max",          # 👁️ 多模态 - 图片理解
    "qwen-vl-plus",         # 💰 性价比多模态
    "qwen-coder",           # 🔧 代码专项
    "qwen-math",            # 🧮 数学专项
]

# 请求超时时间 (秒)
TIMEOUT = 30

# 配额检测间隔 (分钟)
QUOTA_CHECK_INTERVAL = 60
