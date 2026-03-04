# 🦞 懒将军的免费 API 大礼包

> 大人，您要的全都在这儿了！

---

## 📦 已集成技能（直接用！）

### 天气
- **技能**: weather
- **用法**: 直接问"天气怎么样"
- **数据源**: 无需 API 密钥

### 股票
- **技能**: stock-watcher
- **用法**: "添加股票 600519"、"查看股票"
- **数据源**: 10jqka.com.cn

### 动漫推荐
- **技能**: otaku-reco
- **用法**: "推荐动漫"
- **数据源**: AniList API（免费）

### 动漫百科
- **技能**: otaku-wiki
- **用法**: "查一下进击的巨人"
- **数据源**: AniList API（免费）

---

## 🌐 免费 API 清单（无需密钥）

### 娱乐/趣味
| API | 描述 | 端点 |
|-----|------|------|
| Cat Facts | 猫咪冷知识 | `https://catfact.ninja/fact` |
| Dog CEO | 随机狗狗图片 | `https://dog.ceo/api/breeds/image/random` |
| PokéAPI | 宝可梦数据 | `https://pokeapi.co/api/v2/pokemon/{id}` |
| Rick and Morty | 角色数据 | `https://rickandmortyapi.com/api/character/{id}` |
| Advice Slip | 随机建议 | `https://api.adviceslip.com/advice` |
| Chuck Norris | 冷笑话 | `https://api.chucknorris.io/jokes/random` |

### 工具/实用
| API | 描述 | 端点 |
|-----|------|------|
| IP API | IP 信息查询 | `http://ip-api.com/json/{ip}` |
| Timezone DB | 时区数据 | `https://timezonedb.com/api` |
| Holiday API | 节假日查询 | `https://holidayapi.com/` |
| Exchange Rate | 汇率 | `https://api.exchangerate-api.com/v4/latest/USD` |

### 内容/媒体
| API | 描述 | 端点 |
|-----|------|------|
| TheMealDB | 食谱 | `https://www.themealdb.com/api/json/v1/1/search.php?s={meal}` |
| Jikan | 动漫数据 (MyAnimeList) | `https://api.jikan.moe/v4/` |
| Open Library | 图书数据 | `https://openlibrary.org/` |
| Giphy | GIF 搜索 | `https://api.giphy.com/v1/gifs/search` |

---

## 🔑 免费 API 清单（需注册密钥）

### 天气
- **OpenWeatherMap** - 免费 60 次/分钟
- **WeatherAPI** - 免费 100 万次/月

### 金融
- **Alpha Vantage** - 股票/外汇/加密货币
- **Finnhub** - 股票市场数据
- **CoinGecko** - 加密货币（免费无需密钥）

### 地图/位置
- **Mapbox** - 地图服务（免费 5 万次/月）
- **LocationIQ** - 地理编码（免费 5 千次/天）

### 通讯
- **EmailJS** - 邮件发送（免费 200 封/月）
- **Twilio** - 短信/电话（试用额度）

### AI/ML
- **Hugging Face** - 模型 API（免费额度）
- **DeepAI** - 图像处理

---

## 💻 快速调用示例

### Node.js 通用模板

```javascript
async function fetchAPI(url) {
  const res = await fetch(url);
  return await res.json();
}

// 示例：获取猫咪冷知识
const catFact = await fetchAPI('https://catfact.ninja/fact');
console.log(catFact.fact);

// 示例：获取随机狗狗图片
const dogPic = await fetchAPI('https://dog.ceo/api/breeds/image/random');
console.log(dogPic.message);
```

### cURL 快速测试

```bash
# 猫咪冷知识
curl https://catfact.ninja/fact

# 狗狗图片
curl https://dog.ceo/api/breeds/image/random

# 宝可梦数据
curl https://pokeapi.co/api/v2/pokemon/pikachu

# IP 查询
curl http://ip-api.com/json/
```

---

## 📝 使用建议

1. **无需密钥的 API** - 直接用，随便玩
2. **需要密钥的 API** - 去官网注册，一般免费额度够用
3. **生产环境** - 注意 rate limit，加缓存
4. **敏感信息** - API 密钥不要提交到代码库

---

## 🦞 懒将军专属工具

我已经帮你准备好了：

1. **邮箱管理器** - `/workspace/tools/email-manager/`
2. **天气查询** - 直接问我
3. **股票监控** - 直接问我
4. **动漫推荐** - 直接问我

需要加什么新 API，随时说一声！

---

*最后更新：2026-03-04*
*整理：你的专属龙虾 🦞*
