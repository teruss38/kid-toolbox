/* 教材单元词表
   ------------------------------------------------------------------
   书 1：沪教版（深圳）一年级上册（2026 审定新教材）。
        6 个单元、35 个词，中文释义按课本 Word list 校正；
        另附 10 句日常用语（expressions）和 26 个字母例词（letters）。

   词条字段：w 单词 / zh 中文 / ipa 音标 / pos 词性 / en 例句 / cn 例句中文。
   书字段：grade 年级（1–6 数字）/ term 学期（'上' / '下'）/ publisher 教材名。
   加新教材照这个结构写，group 决定下拉框的分组。
*/
window.TEXTBOOKS = [
  {
    "id": "hj-sz-1a",
    "grade": 1,
    "term": "上",
    "publisher": "沪教版（深圳）",
    "group": "学校教材",
    "name": "沪教版（深圳）一年级上册",
    "note": "2026 新版 · 6 个单元 · 35 个词 + 10 句日常用语 + 26 个字母例词（按课本 Word list 与 Chants 整理）",
    "units": [
      {
        "no": 1,
        "title": "What is your family like?",
        "cn": "你的家庭是什么样的？",
        "words": [
          {
            "w": "grandma",
            "zh": "（外）祖母；奶奶；外婆",
            "ipa": "ˈɡrænmɑː",
            "pos": "名词",
            "en": "This is my grandma.",
            "cn": "这是我的奶奶。",
            "syl": "grand·ma"
          },
          {
            "w": "dad",
            "zh": "爸爸",
            "ipa": "dæd",
            "pos": "名词",
            "en": "My dad is tall.",
            "cn": "我爸爸很高。"
          },
          {
            "w": "grandpa",
            "zh": "（外）祖父；爷爷；外公",
            "ipa": "ˈɡrænpɑː",
            "pos": "名词",
            "en": "This is my grandpa.",
            "cn": "这是我的爷爷。",
            "syl": "grand·pa"
          },
          {
            "w": "mum",
            "zh": "妈妈",
            "ipa": "mʌm",
            "pos": "名词",
            "en": "My mum is kind.",
            "cn": "我妈妈很亲切。"
          },
          {
            "w": "brother",
            "zh": "哥哥；弟弟",
            "ipa": "ˈbrʌðə(r)",
            "pos": "名词",
            "en": "He is my brother.",
            "cn": "他是我的哥哥。",
            "syl": "bro·ther"
          },
          {
            "w": "sister",
            "zh": "姐姐；妹妹",
            "ipa": "ˈsɪstə(r)",
            "pos": "名词",
            "en": "She is my sister.",
            "cn": "她是我的姐姐。",
            "syl": "sis·ter"
          }
        ]
      },
      {
        "no": 2,
        "title": "How are you today?",
        "cn": "你今天怎么样？",
        "words": [
          {
            "w": "cold",
            "zh": "冷的",
            "ipa": "kəʊld",
            "pos": "形容词",
            "en": "It is cold today.",
            "cn": "今天很冷。"
          },
          {
            "w": "hot",
            "zh": "热的",
            "ipa": "hɒt",
            "pos": "形容词",
            "en": "It is hot today.",
            "cn": "今天很热。"
          },
          {
            "w": "thirsty",
            "zh": "口渴的",
            "ipa": "ˈθɜːsti",
            "pos": "形容词",
            "en": "I am thirsty.",
            "cn": "我口渴了。",
            "syl": "thirs·ty"
          },
          {
            "w": "hungry",
            "zh": "饿的",
            "ipa": "ˈhʌŋɡri",
            "pos": "形容词",
            "en": "I am hungry.",
            "cn": "我饿了。",
            "syl": "hun·gry"
          }
        ]
      },
      {
        "no": 3,
        "title": "What do you take to school?",
        "cn": "你带什么去学校？",
        "words": [
          {
            "w": "one",
            "zh": "一",
            "ipa": "wʌn",
            "pos": "数词",
            "en": "I have one pencil.",
            "cn": "我有一支铅笔。"
          },
          {
            "w": "two",
            "zh": "二",
            "ipa": "tuː",
            "pos": "数词",
            "en": "I have two books.",
            "cn": "我有两本书。"
          },
          {
            "w": "three",
            "zh": "三",
            "ipa": "θriː",
            "pos": "数词",
            "en": "I see three rulers.",
            "cn": "我看见三把尺子。"
          },
          {
            "w": "four",
            "zh": "四",
            "ipa": "fɔː",
            "pos": "数词",
            "en": "I have four erasers.",
            "cn": "我有四块橡皮。"
          },
          {
            "w": "pencil",
            "zh": "铅笔",
            "ipa": "ˈpensl",
            "pos": "名词",
            "en": "This is my pencil.",
            "cn": "这是我的铅笔。",
            "syl": "pen·cil"
          },
          {
            "w": "ruler",
            "zh": "直尺",
            "ipa": "ˈruːlə(r)",
            "pos": "名词",
            "en": "I have a ruler.",
            "cn": "我有一把直尺。",
            "syl": "ru·ler"
          },
          {
            "w": "eraser",
            "zh": "橡皮",
            "ipa": "ɪˈreɪzə(r)",
            "pos": "名词",
            "en": "Give me an eraser.",
            "cn": "给我一块橡皮。",
            "syl": "e·ra·ser"
          },
          {
            "w": "pencil case",
            "zh": "铅笔盒；铅笔袋",
            "ipa": "ˈpensl keɪs",
            "pos": "名词",
            "syl": "pen·cil case",
            "en": "My pencil case is blue.",
            "cn": "我的铅笔盒是蓝色的。"
          }
        ]
      },
      {
        "no": 4,
        "title": "What can you do?",
        "cn": "你会做什么？",
        "words": [
          {
            "w": "draw",
            "zh": "画",
            "ipa": "drɔː",
            "pos": "动词",
            "en": "I can draw.",
            "cn": "我会画画。"
          },
          {
            "w": "write",
            "zh": "写字；书写",
            "ipa": "raɪt",
            "pos": "动词",
            "en": "I can write.",
            "cn": "我会写字。"
          },
          {
            "w": "read",
            "zh": "阅读",
            "ipa": "riːd",
            "pos": "动词",
            "en": "I can read.",
            "cn": "我会读书。"
          },
          {
            "w": "sing",
            "zh": "唱（歌）",
            "ipa": "sɪŋ",
            "pos": "动词",
            "en": "I can sing.",
            "cn": "我会唱歌。"
          },
          {
            "w": "dance",
            "zh": "跳舞",
            "ipa": "dɑːns",
            "pos": "动词",
            "en": "I can dance.",
            "cn": "我会跳舞。"
          }
        ]
      },
      {
        "no": 5,
        "title": "What is your favourite animal?",
        "cn": "你最喜欢什么动物？",
        "words": [
          {
            "w": "dog",
            "zh": "狗",
            "ipa": "dɒɡ",
            "pos": "名词",
            "en": "The dog is big.",
            "cn": "这只狗很大。"
          },
          {
            "w": "cat",
            "zh": "猫",
            "ipa": "kæt",
            "pos": "名词",
            "en": "The cat is cute.",
            "cn": "这只猫很可爱。"
          },
          {
            "w": "fish",
            "zh": "鱼",
            "ipa": "fɪʃ",
            "pos": "名词",
            "en": "The fish can swim.",
            "cn": "鱼会游泳。"
          },
          {
            "w": "bird",
            "zh": "鸟",
            "ipa": "bɜːd",
            "pos": "名词",
            "en": "The bird can fly.",
            "cn": "鸟会飞。"
          },
          {
            "w": "hamster",
            "zh": "仓鼠",
            "ipa": "ˈhæmstə(r)",
            "pos": "名词",
            "en": "I have a hamster.",
            "cn": "我有一只仓鼠。",
            "syl": "ham·ster"
          },
          {
            "w": "tortoise",
            "zh": "龟",
            "ipa": "ˈtɔːtəs",
            "pos": "名词",
            "en": "The tortoise is slow.",
            "cn": "乌龟很慢。",
            "syl": "tor·toise"
          }
        ]
      },
      {
        "no": 6,
        "title": "What colours can you see?",
        "cn": "你能看到哪些颜色？",
        "words": [
          {
            "w": "red",
            "zh": "红色的；红色",
            "ipa": "red",
            "pos": "形容词；名词",
            "en": "The apple is red.",
            "cn": "苹果是红色的。"
          },
          {
            "w": "white",
            "zh": "白色的；白色",
            "ipa": "waɪt",
            "pos": "形容词；名词",
            "en": "The cloud is white.",
            "cn": "云是白色的。"
          },
          {
            "w": "yellow",
            "zh": "黄色的；黄色",
            "ipa": "ˈjeləʊ",
            "pos": "形容词；名词",
            "en": "The banana is yellow.",
            "cn": "香蕉是黄色的。",
            "syl": "yel·low"
          },
          {
            "w": "green",
            "zh": "绿色的；绿色",
            "ipa": "ɡriːn",
            "pos": "形容词；名词",
            "en": "The tree is green.",
            "cn": "树是绿色的。"
          },
          {
            "w": "blue",
            "zh": "蓝色的；蓝色",
            "ipa": "bluː",
            "pos": "形容词；名词",
            "en": "The sky is blue.",
            "cn": "天空是蓝色的。"
          },
          {
            "w": "black",
            "zh": "黑色的；黑色",
            "ipa": "blæk",
            "pos": "形容词；名词",
            "en": "The cat is black.",
            "cn": "这只猫是黑色的。"
          }
        ]
      }
    ],
    "expressions": [
      {
        "en": "Bye!",
        "cn": "再见！",
        "unit": 1
      },
      {
        "en": "Hello.",
        "cn": "你好。",
        "unit": 2
      },
      {
        "en": "Hi.",
        "cn": "你好。",
        "unit": 2
      },
      {
        "en": "Thank you.",
        "cn": "谢谢。",
        "unit": 2
      },
      {
        "en": "Good morning.",
        "cn": "早上好。",
        "unit": 3
      },
      {
        "en": "Sorry.",
        "cn": "对不起。",
        "unit": 3
      },
      {
        "en": "Great!",
        "cn": "太好了！",
        "unit": 4
      },
      {
        "en": "Be careful!",
        "cn": "小心！",
        "unit": 5
      },
      {
        "en": "Good job!",
        "cn": "干得好！",
        "unit": 6
      },
      {
        "en": "Well done!",
        "cn": "做得好！",
        "unit": 6
      }
    ],
    "letters": [
      {
        "letter": "Aa",
        "word": "ant",
        "cn": "蚂蚁"
      },
      {
        "letter": "Bb",
        "word": "bear",
        "cn": "熊"
      },
      {
        "letter": "Cc",
        "word": "cow",
        "cn": "奶牛"
      },
      {
        "letter": "Dd",
        "word": "dog",
        "cn": "狗"
      },
      {
        "letter": "Ee",
        "word": "elephant",
        "cn": "大象"
      },
      {
        "letter": "Ff",
        "word": "frog",
        "cn": "青蛙"
      },
      {
        "letter": "Gg",
        "word": "giraffe",
        "cn": "长颈鹿"
      },
      {
        "letter": "Hh",
        "word": "hen",
        "cn": "母鸡"
      },
      {
        "letter": "Ii",
        "word": "insect",
        "cn": "昆虫"
      },
      {
        "letter": "Jj",
        "word": "jellyfish",
        "cn": "水母"
      },
      {
        "letter": "Kk",
        "word": "kangaroo",
        "cn": "袋鼠"
      },
      {
        "letter": "Ll",
        "word": "lion",
        "cn": "狮子"
      },
      {
        "letter": "Mm",
        "word": "monkey",
        "cn": "猴子"
      },
      {
        "letter": "Nn",
        "word": "nightingale",
        "cn": "夜莺"
      },
      {
        "letter": "Oo",
        "word": "ox",
        "cn": "公牛"
      },
      {
        "letter": "Pp",
        "word": "pig",
        "cn": "猪"
      },
      {
        "letter": "Qq",
        "word": "queen bee",
        "cn": "蜂王"
      },
      {
        "letter": "Rr",
        "word": "rabbit",
        "cn": "兔子"
      },
      {
        "letter": "Ss",
        "word": "snake",
        "cn": "蛇"
      },
      {
        "letter": "Tt",
        "word": "tiger",
        "cn": "老虎"
      },
      {
        "letter": "Uu",
        "word": "duck",
        "cn": "鸭子"
      },
      {
        "letter": "Vv",
        "word": "dove",
        "cn": "鸽子"
      },
      {
        "letter": "Ww",
        "word": "swan",
        "cn": "天鹅"
      },
      {
        "letter": "Xx",
        "word": "fox",
        "cn": "狐狸"
      },
      {
        "letter": "Yy",
        "word": "yak",
        "cn": "牦牛"
      },
      {
        "letter": "Zz",
        "word": "zebra",
        "cn": "斑马"
      }
    ]
  }
,
  {
    "id": "hj-sz-1b",
    "grade": 1,
    "term": "下",
    "publisher": "沪教版（深圳）",
    "group": "学校教材",
    "name": "沪教版（深圳）一年级下册",
    "note": "2026 新版 · 6 个单元 · 41 个词 + 6 句单元句式（按公开教辅与课本 Word list 整理，和课本有出入以课本为准；例句为自拟简单句）",
    "units": [
      {
        "no": 1,
        "title": "What food do you like?",
        "cn": "你喜欢什么食物？",
        "words": [
          {
            "w": "noodles",
            "zh": "（复数）面条",
            "ipa": "ˈnuːdlz",
            "pos": "名词",
            "en": "I like noodles.",
            "cn": "我喜欢面条。"
          },
          {
            "w": "baozi",
            "zh": "包子",
            "ipa": "ˈbaʊzi",
            "pos": "名词",
            "en": "Baozi is yummy.",
            "cn": "包子很好吃。"
          },
          {
            "w": "rice",
            "zh": "米饭",
            "ipa": "raɪs",
            "pos": "名词",
            "en": "I eat rice every day.",
            "cn": "我每天吃米饭。"
          },
          {
            "w": "carrot",
            "zh": "胡萝卜",
            "ipa": "ˈkærət",
            "pos": "名词",
            "en": "Rabbits like carrots.",
            "cn": "兔子喜欢胡萝卜。"
          },
          {
            "w": "tomato",
            "zh": "西红柿",
            "ipa": "təˈmɑːtəʊ",
            "pos": "名词",
            "en": "The tomato is red.",
            "cn": "这个西红柿是红的。",
            "syl": "to·ma·to"
          },
          {
            "w": "bread",
            "zh": "面包",
            "ipa": "bred",
            "pos": "名词",
            "en": "I have bread for breakfast.",
            "cn": "我早饭吃面包。"
          },
          {
            "w": "egg",
            "zh": "鸡蛋",
            "ipa": "eɡ",
            "pos": "名词",
            "en": "I have an egg every day.",
            "cn": "我每天吃一个鸡蛋。"
          },
          {
            "w": "milk",
            "zh": "牛奶",
            "ipa": "mɪlk",
            "pos": "名词",
            "en": "Milk is good for you.",
            "cn": "喝牛奶对身体好。"
          }
        ]
      },
      {
        "no": 2,
        "title": "What do we do in the classroom?",
        "cn": "我们在教室里做什么？",
        "words": [
          {
            "w": "window",
            "zh": "窗户",
            "ipa": "ˈwɪndəʊ",
            "pos": "名词",
            "en": "Open the window, please.",
            "cn": "请打开窗户。",
            "syl": "win·dow"
          },
          {
            "w": "blackboard",
            "zh": "黑板",
            "ipa": "ˈblækbɔːd",
            "pos": "名词",
            "en": "Look at the blackboard.",
            "cn": "看黑板。"
          },
          {
            "w": "door",
            "zh": "门",
            "ipa": "dɔː(r)",
            "pos": "名词",
            "en": "Close the door, please.",
            "cn": "请关上门。"
          },
          {
            "w": "desk",
            "zh": "书桌",
            "ipa": "desk",
            "pos": "名词",
            "en": "My desk is clean.",
            "cn": "我的书桌很干净。"
          },
          {
            "w": "chair",
            "zh": "椅子",
            "ipa": "tʃeə(r)",
            "pos": "名词",
            "en": "Sit on the chair.",
            "cn": "请坐在椅子上。"
          },
          {
            "w": "schoolbag",
            "zh": "书包",
            "ipa": "ˈskuːlbæɡ",
            "pos": "名词",
            "en": "My schoolbag is heavy.",
            "cn": "我的书包很重。",
            "syl": "school·bag"
          }
        ]
      },
      {
        "no": 3,
        "title": "How do we play?",
        "cn": "我们怎么玩？",
        "words": [
          {
            "w": "ride a bike",
            "zh": "骑自行车",
            "ipa": "raɪd ə baɪk",
            "pos": "动词短语",
            "en": "I ride a bike to school.",
            "cn": "我骑自行车上学。"
          },
          {
            "w": "ride a scooter",
            "zh": "骑滑板车",
            "ipa": "raɪd ə ˈskuːtə(r)",
            "pos": "动词短语",
            "en": "He rides a scooter in the park.",
            "cn": "他在公园里骑滑板车。"
          },
          {
            "w": "rollerblade",
            "zh": "滑轮滑",
            "ipa": "ˈrəʊləbleɪd",
            "pos": "动词",
            "en": "I can rollerblade fast.",
            "cn": "我滑轮滑滑得很快。",
            "syl": "rol·ler·blade"
          },
          {
            "w": "play football",
            "zh": "踢足球",
            "ipa": "pleɪ ˈfʊtbɔːl",
            "pos": "动词短语",
            "en": "We play football after school.",
            "cn": "我们放学后踢足球。"
          },
          {
            "w": "skateboard",
            "zh": "滑滑板",
            "ipa": "ˈskeɪtbɔːd",
            "pos": "动词",
            "en": "She can skateboard.",
            "cn": "她会滑滑板。",
            "syl": "skate·board"
          }
        ]
      },
      {
        "no": 4,
        "title": "Which season do you like?",
        "cn": "你喜欢哪个季节？",
        "words": [
          {
            "w": "spring",
            "zh": "春天",
            "ipa": "sprɪŋ",
            "pos": "名词",
            "en": "I like spring.",
            "cn": "我喜欢春天。"
          },
          {
            "w": "warm",
            "zh": "暖和的",
            "ipa": "wɔːm",
            "pos": "形容词",
            "en": "Spring is warm.",
            "cn": "春天很暖和。"
          },
          {
            "w": "summer",
            "zh": "夏天",
            "ipa": "ˈsʌmə(r)",
            "pos": "名词",
            "en": "Summer is hot.",
            "cn": "夏天很热。",
            "syl": "sum·mer"
          },
          {
            "w": "hot",
            "zh": "炎热的",
            "ipa": "hɒt",
            "pos": "形容词",
            "en": "It is hot in summer.",
            "cn": "夏天很热。"
          },
          {
            "w": "autumn",
            "zh": "秋天",
            "ipa": "ˈɔːtəm",
            "pos": "名词",
            "en": "Autumn is cool.",
            "cn": "秋天凉爽舒服。",
            "syl": "au·tumn"
          },
          {
            "w": "cool",
            "zh": "凉爽的",
            "ipa": "kuːl",
            "pos": "形容词",
            "en": "The wind is cool.",
            "cn": "风很凉爽。"
          },
          {
            "w": "winter",
            "zh": "冬天",
            "ipa": "ˈwɪntə(r)",
            "pos": "名词",
            "en": "Winter is cold.",
            "cn": "冬天很冷。",
            "syl": "win·ter"
          },
          {
            "w": "cold",
            "zh": "寒冷的",
            "ipa": "kəʊld",
            "pos": "形容词",
            "en": "I am cold today.",
            "cn": "我今天很冷。"
          }
        ]
      },
      {
        "no": 5,
        "title": "What do you know about fruit?",
        "cn": "关于水果你知道什么？",
        "words": [
          {
            "w": "lemon",
            "zh": "柠檬",
            "ipa": "ˈlemən",
            "pos": "名词",
            "en": "The lemon is sour.",
            "cn": "柠檬是酸的。",
            "syl": "le·mon"
          },
          {
            "w": "banana",
            "zh": "香蕉",
            "ipa": "bəˈnɑːnə",
            "pos": "名词",
            "en": "Monkeys like bananas.",
            "cn": "猴子喜欢香蕉。",
            "syl": "ba·na·na"
          },
          {
            "w": "apple",
            "zh": "苹果",
            "ipa": "ˈæpl",
            "pos": "名词",
            "en": "An apple a day.",
            "cn": "一天一个苹果。",
            "syl": "ap·ple"
          },
          {
            "w": "watermelon",
            "zh": "西瓜",
            "ipa": "ˈwɔːtəmelən",
            "pos": "名词",
            "en": "Watermelon is sweet.",
            "cn": "西瓜很甜。",
            "syl": "wa·ter·me·lon"
          },
          {
            "w": "pear",
            "zh": "梨",
            "ipa": "peə(r)",
            "pos": "名词",
            "en": "The pear is juicy.",
            "cn": "这个梨很多汁。"
          },
          {
            "w": "pineapple",
            "zh": "菠萝",
            "ipa": "ˈpaɪnæpl",
            "pos": "名词",
            "en": "I like pineapple.",
            "cn": "我喜欢菠萝。",
            "syl": "pine·ap·ple"
          },
          {
            "w": "peach",
            "zh": "桃子",
            "ipa": "piːtʃ",
            "pos": "名词",
            "en": "The peach is pink.",
            "cn": "这个桃子是粉的。"
          },
          {
            "w": "orange",
            "zh": "橙子；柑橘",
            "ipa": "ˈɒrɪndʒ",
            "pos": "名词",
            "en": "I have an orange.",
            "cn": "我有一个橙子。",
            "syl": "or·ange"
          }
        ]
      },
      {
        "no": 6,
        "title": "How do animals grow?",
        "cn": "动物是怎么长大的？",
        "words": [
          {
            "w": "tadpole",
            "zh": "蝌蚪",
            "ipa": "ˈtædpəʊl",
            "pos": "名词",
            "en": "The tadpole grows into a frog.",
            "cn": "蝌蚪长成青蛙。",
            "syl": "tad·pole"
          },
          {
            "w": "frog",
            "zh": "青蛙",
            "ipa": "frɒɡ",
            "pos": "名词",
            "en": "The frog jumps.",
            "cn": "青蛙会跳。"
          },
          {
            "w": "butterfly",
            "zh": "蝴蝶",
            "ipa": "ˈbʌtəflaɪ",
            "pos": "名词",
            "en": "The butterfly is beautiful.",
            "cn": "蝴蝶很漂亮。",
            "syl": "but·ter·fly"
          },
          {
            "w": "goldfish",
            "zh": "金鱼",
            "ipa": "ˈɡəʊldfɪʃ",
            "pos": "名词",
            "en": "The goldfish swims.",
            "cn": "金鱼在水里游。",
            "syl": "gold·fish"
          },
          {
            "w": "duck",
            "zh": "鸭子",
            "ipa": "dʌk",
            "pos": "名词",
            "en": "The duck can swim.",
            "cn": "鸭子会游泳。"
          },
          {
            "w": "tortoise",
            "zh": "龟",
            "ipa": "ˈtɔːtəs",
            "pos": "名词",
            "en": "The tortoise walks slowly.",
            "cn": "乌龟走得很慢。",
            "syl": "tor·toise"
          }
        ]
      }
    ],
    "expressions": [
      {
        "en": "What food do you like?",
        "cn": "你喜欢什么食物？"
      },
      {
        "en": "What do we do in the classroom?",
        "cn": "我们在教室里做什么？"
      },
      {
        "en": "How do we play?",
        "cn": "我们怎么玩？"
      },
      {
        "en": "Which season do you like?",
        "cn": "你喜欢哪个季节？"
      },
      {
        "en": "What do you know about fruit?",
        "cn": "关于水果你知道什么？"
      },
      {
        "en": "How do animals grow?",
        "cn": "动物是怎么长大的？"
      }
    ]
  }
];
