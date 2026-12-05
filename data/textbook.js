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
];
