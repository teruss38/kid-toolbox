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
  },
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
  },
  {
    "id": "hj-sz-2a",
    "grade": 2,
    "term": "上",
    "publisher": "沪教版（深圳）",
    "group": "学校教材",
    "name": "沪教版（深圳）二年级上册",
    "note": "6 个单元 · 33 个词条（2026 新教材）。词条与中文释义按教习网单词表页（yyld.51jiaoxi.com/ershang/hjbsz_danci.html 及各单元页）与英语朗读宝（yy.suyang123.com 各单元 words 页）整理，两站词库同源互证，另以 51jiaoxi 知识点清单文档与 21cnjy 沪教版新二上教辅课件/教学设计互核单元标题与词汇；音标为英式通用标注（带重音）；例句自拟（一年级水平）。Unit 5 故事页另含认读词 donkey、goat、butterfly、puppy，练习单另见 fish、tortoise，均未列入该书单元单词表，故未收录；来源网站将出版社标为“上海教育出版社（辽沈用）”，与深圳用版标注或有出入。按公开教辅整理，和课本有出入以课本为准。",
    "units": [
      {
        "no": 1,
        "title": "What can you do with your five senses?",
        "cn": "你能用你的五感做什么？",
        "words": [
          {
            "w": "feel",
            "zh": "感觉到",
            "ipa": "/fiːl/",
            "pos": "动词",
            "en": "I feel very happy today.",
            "cn": "我今天感觉很开心。"
          },
          {
            "w": "see",
            "zh": "看见",
            "ipa": "/siː/",
            "pos": "动词",
            "en": "I can see a big bird.",
            "cn": "我能看见一只小鸟。"
          },
          {
            "w": "smell",
            "zh": "闻到",
            "ipa": "/smel/",
            "pos": "动词",
            "en": "I can smell the nice cake.",
            "cn": "我能闻到蛋糕的香味。"
          },
          {
            "w": "hear",
            "zh": "听见",
            "ipa": "/hɪə(r)/",
            "pos": "动词",
            "en": "I can hear the birds sing.",
            "cn": "我能听见鸟儿唱歌。"
          },
          {
            "w": "taste",
            "zh": "品尝（味道）",
            "ipa": "/teɪst/",
            "pos": "动词",
            "en": "I like to taste the apple.",
            "cn": "我想尝一尝这个苹果。"
          }
        ]
      },
      {
        "no": 2,
        "title": "What do you like about your family?",
        "cn": "关于你的家人你喜欢什么？",
        "words": [
          {
            "w": "uncle",
            "zh": "舅父；叔父；伯父；姑父；姨父",
            "ipa": "/ˈʌŋkl/",
            "pos": "名词",
            "en": "My uncle can draw pictures.",
            "cn": "我叔叔会画画。",
            "syl": "un·cle"
          },
          {
            "w": "aunt",
            "zh": "姑母；姨母；伯母；婶母；舅母",
            "ipa": "/ɑːnt/",
            "pos": "名词",
            "en": "My aunt is a teacher.",
            "cn": "我姑姑是老师。"
          },
          {
            "w": "cousin",
            "zh": "堂兄（或弟、姐、妹）；表兄（或弟、姐、妹）",
            "ipa": "/ˈkʌzn/",
            "pos": "名词",
            "en": "My cousin has a new bike.",
            "cn": "我表哥有一辆新自行车。",
            "syl": "cou·sin"
          },
          {
            "w": "old",
            "zh": "年纪大的",
            "ipa": "/əʊld/",
            "pos": "形容词",
            "en": "My grandpa is old but strong.",
            "cn": "我爷爷年纪大了但很强壮。"
          },
          {
            "w": "young",
            "zh": "年轻的",
            "ipa": "/jʌŋ/",
            "pos": "形容词",
            "en": "The little bird is young.",
            "cn": "这只小鸟还年轻。"
          },
          {
            "w": "cute",
            "zh": "可爱的",
            "ipa": "/kjuːt/",
            "pos": "形容词",
            "en": "The panda is so cute.",
            "cn": "这只熊猫真可爱。"
          }
        ]
      },
      {
        "no": 3,
        "title": "What is your favourite toy?",
        "cn": "你最喜欢的玩具是什么？",
        "words": [
          {
            "w": "doll",
            "zh": "玩具娃娃",
            "ipa": "/dɒl/",
            "pos": "名词",
            "en": "This doll has long hair.",
            "cn": "这个娃娃有长头发。"
          },
          {
            "w": "toy plane",
            "zh": "玩具飞机",
            "ipa": "/ˈtɔɪ pleɪn/",
            "pos": "名词短语",
            "en": "My toy plane can fly high.",
            "cn": "我的玩具飞机能飞很高。"
          },
          {
            "w": "toy bear",
            "zh": "玩具熊",
            "ipa": "/ˈtɔɪ beə(r)/",
            "pos": "名词短语",
            "en": "The toy bear is so soft.",
            "cn": "这只玩具熊好柔软。"
          },
          {
            "w": "ball",
            "zh": "球",
            "ipa": "/bɔːl/",
            "pos": "名词",
            "en": "Let us play with the ball.",
            "cn": "我们一起玩球吧。"
          },
          {
            "w": "robot",
            "zh": "机器人",
            "ipa": "/ˈrəʊbɒt/",
            "pos": "名词",
            "en": "The robot can dance for us.",
            "cn": "机器人能为我们跳舞。",
            "syl": "ro·bot"
          },
          {
            "w": "jigsaw puzzle",
            "zh": "拼图游戏",
            "ipa": "/ˈdʒɪsɔː ˈpʌzl/",
            "pos": "名词短语",
            "en": "This jigsaw puzzle is fun.",
            "cn": "这个拼图很有趣。",
            "syl": "jig·saw puz·zle"
          }
        ]
      },
      {
        "no": 4,
        "title": "What is around your home?",
        "cn": "你的家周围有什么？",
        "words": [
          {
            "w": "pet shop",
            "zh": "宠物店",
            "ipa": "/ˈpet ʃɒp/",
            "pos": "名词短语",
            "en": "We can buy fish at the pet shop.",
            "cn": "我们能在宠物店买鱼。"
          },
          {
            "w": "fruit shop",
            "zh": "水果店",
            "ipa": "/ˈfruːt ʃɒp/",
            "pos": "名词短语",
            "en": "The fruit shop sells sweet apples.",
            "cn": "水果店卖甜苹果。"
          },
          {
            "w": "cinema",
            "zh": "电影院",
            "ipa": "/ˈsɪnəmə/",
            "pos": "名词",
            "en": "We watch films at the cinema.",
            "cn": "我们在电影院看电影。",
            "syl": "ci·ne·ma"
          },
          {
            "w": "zoo",
            "zh": "动物园",
            "ipa": "/zuː/",
            "pos": "名词",
            "en": "I see many animals in the zoo.",
            "cn": "我在动物园看见很多动物。"
          },
          {
            "w": "park",
            "zh": "公园",
            "ipa": "/pɑːk/",
            "pos": "名词",
            "en": "We play games in the park.",
            "cn": "我们在公园里玩游戏。"
          },
          {
            "w": "toy shop",
            "zh": "玩具店",
            "ipa": "/ˈtɔɪ ʃɒp/",
            "pos": "名词短语",
            "en": "The toy shop is near my home.",
            "cn": "玩具店在我家附近。"
          }
        ]
      },
      {
        "no": 5,
        "title": "What do you like about farms?",
        "cn": "关于农场你喜欢什么？",
        "words": [
          {
            "w": "cow",
            "zh": "奶牛",
            "ipa": "/kaʊ/",
            "pos": "名词",
            "en": "The cow eats green grass.",
            "cn": "奶牛吃绿草。"
          },
          {
            "w": "sheep",
            "zh": "羊；绵羊",
            "ipa": "/ʃiːp/",
            "pos": "名词",
            "en": "The sheep has white wool.",
            "cn": "绵羊有白色的毛。"
          },
          {
            "w": "duck",
            "zh": "鸭",
            "ipa": "/dʌk/",
            "pos": "名词",
            "en": "The duck can swim in water.",
            "cn": "鸭子会在水里游泳。"
          },
          {
            "w": "chick",
            "zh": "小鸡",
            "ipa": "/tʃɪk/",
            "pos": "名词",
            "en": "The little chick is yellow.",
            "cn": "小鸡是黄色的。"
          },
          {
            "w": "chicken",
            "zh": "鸡",
            "ipa": "/ˈtʃɪkɪn/",
            "pos": "名词",
            "en": "The chicken has two big wings.",
            "cn": "鸡有两只大翅膀。",
            "syl": "chick·en"
          },
          {
            "w": "pig",
            "zh": "猪",
            "ipa": "/pɪɡ/",
            "pos": "名词",
            "en": "The fat pig is sleeping.",
            "cn": "胖胖的猪在睡觉。"
          }
        ]
      },
      {
        "no": 6,
        "title": "How do people celebrate the Mid-Autumn Festival?",
        "cn": "人们怎样庆祝中秋节？",
        "words": [
          {
            "w": "play with lanterns",
            "zh": "玩灯笼",
            "ipa": "/pleɪ wɪl ˈlantənz/",
            "pos": "动词短语",
            "en": "We play with lanterns at night.",
            "cn": "我们晚上玩灯笼。",
            "syl": "lan·terns"
          },
          {
            "w": "eat mooncakes",
            "zh": "吃月饼",
            "ipa": "/iːt ˈmuːnkeɪks/",
            "pos": "动词短语",
            "en": "I eat mooncakes with my family.",
            "cn": "我和家人一起吃月饼。",
            "syl": "moon·cakes"
          },
          {
            "w": "solve riddles",
            "zh": "猜谜语",
            "ipa": "/sɒlv ˈrɪdlz/",
            "pos": "动词短语",
            "en": "Children like to solve riddles.",
            "cn": "孩子们喜欢猜谜语。"
          },
          {
            "w": "look at the moon",
            "zh": "赏月",
            "ipa": "/lʊk ət ðə muːn/",
            "pos": "动词短语",
            "en": "We look at the moon together.",
            "cn": "我们一起赏月。"
          }
        ]
      }
    ]
  },
  {
    "id": "hj-sz-3b",
    "grade": 3,
    "term": "下",
    "publisher": "沪教版（深圳）",
    "group": "学校教材",
    "name": "沪教版（深圳）三年级下册",
    "note": "8个单元·153个词/短语。按公开教辅整理（教习网英语朗读宝汇总页、英语朗读宝suyang123逐单元页，并与公众号『单词听写王』深圳沪教版三下Unit 3默写样张互核），和课本有出入以课本为准；例句自拟。来源站点将Unit 8标题显示为'What do you do on Children'，据词条Children's Day推断完整标题为'What do you do on Children's Day?'。个别词性标注按来源原文（如our/her标形容词、tomorrow标名词），已按通行语法微调为代词/名词。版本核对：单元标题与顺序与深圳新教材（沪教版·深圳1-6年级·新教材，2024审定、2026春三年级下册使用）一致，非旧版Module结构；21世纪教育网标注'沪教版（深圳1-6年级）（新教材）'的Unit 1教案核心词汇（read/sing/paint/dance/swim/play basketball/ping-pong/football）与本词表吻合。",
    "units": [
      {
        "no": 1,
        "title": "How do we spend our free time?",
        "cn": "我们如何度过空闲时间？",
        "words": [
          {
            "w": "our",
            "zh": "我们的",
            "ipa": "aʊə",
            "pos": "代词",
            "en": "This is our new school.",
            "cn": "这是我们的新学校。"
          },
          {
            "w": "read",
            "zh": "看；读",
            "ipa": "riːd",
            "pos": "动词",
            "en": "I like to read books.",
            "cn": "我喜欢读书。"
          },
          {
            "w": "sing",
            "zh": "唱；唱歌",
            "ipa": "sɪŋ",
            "pos": "动词",
            "en": "Let's sing an English song.",
            "cn": "我们一起唱英文歌吧。"
          },
          {
            "w": "paint",
            "zh": "用颜料画",
            "ipa": "peɪnt",
            "pos": "动词",
            "en": "I can paint a picture.",
            "cn": "我会画一幅画。"
          },
          {
            "w": "dance",
            "zh": "跳舞",
            "ipa": "dɑːns",
            "pos": "动词",
            "en": "They dance to the music.",
            "cn": "他们跟着音乐跳舞。"
          },
          {
            "w": "swim",
            "zh": "游泳",
            "ipa": "swɪm",
            "pos": "动词",
            "en": "We swim in the pool.",
            "cn": "我们在游泳池里游泳。"
          },
          {
            "w": "play basketball",
            "zh": "打篮球",
            "ipa": "pleɪ ˈbɑːskɪtbɔːl",
            "pos": "动词短语",
            "en": "My brother plays basketball after school.",
            "cn": "我哥哥放学后打篮球。"
          },
          {
            "w": "play ping-pong",
            "zh": "打乒乓球",
            "ipa": "pleɪ pɪŋ pɔːŋ",
            "pos": "动词短语",
            "en": "We play ping-pong on Sunday.",
            "cn": "我们星期天打乒乓球。"
          },
          {
            "w": "play football",
            "zh": "踢足球",
            "ipa": "pleɪ ˈfʊtbɔːl",
            "pos": "动词短语",
            "en": "The boys play football now.",
            "cn": "男孩们现在在踢足球。"
          },
          {
            "w": "Ms",
            "zh": "女士（不知婚否）",
            "ipa": "mɪz",
            "pos": "名词",
            "en": "Ms Li is our teacher.",
            "cn": "李女士是我们的老师。"
          },
          {
            "w": "talk",
            "zh": "谈论，说话",
            "ipa": "tɔːk",
            "pos": "动词",
            "en": "We talk to our friends.",
            "cn": "我们和朋友们交谈。"
          },
          {
            "w": "hobby",
            "zh": "业余爱好",
            "ipa": "ˈhɒbi",
            "pos": "名词",
            "en": "Reading is my hobby.",
            "cn": "阅读是我的爱好。",
            "syl": "hob·by"
          },
          {
            "w": "do",
            "zh": "做；干",
            "ipa": "duː",
            "pos": "动词",
            "en": "I do my homework first.",
            "cn": "我先做作业。"
          },
          {
            "w": "free",
            "zh": "空闲的，有空的",
            "ipa": "friː",
            "pos": "形容词",
            "en": "Are you free today?",
            "cn": "你今天有空吗？"
          },
          {
            "w": "music",
            "zh": "音乐",
            "ipa": "ˈmjuːzɪk",
            "pos": "名词",
            "en": "I like listening to music.",
            "cn": "我喜欢听音乐。",
            "syl": "mu·sic"
          },
          {
            "w": "favourite",
            "zh": "特别喜爱的",
            "ipa": "ˈfeɪvərɪt",
            "pos": "形容词",
            "en": "My favourite colour is red.",
            "cn": "我最喜欢的颜色是红色。",
            "syl": "fa·vour·ite"
          },
          {
            "w": "sport",
            "zh": "体育运动",
            "ipa": "spɔːt",
            "pos": "名词",
            "en": "Swimming is a good sport.",
            "cn": "游泳是一项好运动。"
          }
        ]
      },
      {
        "no": 2,
        "title": "How do we make friends?",
        "cn": "我们如何交朋友？",
        "words": [
          {
            "w": "play a game",
            "zh": "做游戏",
            "ipa": "pleɪ ə ɡeɪm",
            "pos": "动词短语",
            "en": "Let's play a game together.",
            "cn": "我们一起做个游戏吧。"
          },
          {
            "w": "take a photo",
            "zh": "拍照",
            "ipa": "teɪk ə ˈfəʊtəʊ",
            "pos": "动词短语",
            "en": "Dad takes a photo of us.",
            "cn": "爸爸给我们拍照。"
          },
          {
            "w": "row a boat",
            "zh": "划船",
            "ipa": "rəʊ ə bəʊt",
            "pos": "动词短语",
            "en": "We row a boat on the lake.",
            "cn": "我们在湖上划船。"
          },
          {
            "w": "tell a story",
            "zh": "讲故事",
            "ipa": "tel ə ˈstɔːri",
            "pos": "动词短语",
            "en": "Grandma tells a nice story.",
            "cn": "奶奶讲了一个好听的故事。"
          },
          {
            "w": "boat",
            "zh": "小船",
            "ipa": "bəʊt",
            "pos": "名词",
            "en": "The boat is on the river.",
            "cn": "小船在河上。"
          },
          {
            "w": "sandcastle",
            "zh": "沙堡",
            "ipa": "ˈsændˌkɑːsl",
            "pos": "名词",
            "en": "I build a big sandcastle.",
            "cn": "我堆了一个大沙堡。",
            "syl": "sand·cas·tle"
          },
          {
            "w": "great",
            "zh": "很好的；很棒的",
            "ipa": "ɡreɪt",
            "pos": "形容词",
            "en": "Our team is great!",
            "cn": "我们队很棒！"
          },
          {
            "w": "sand",
            "zh": "沙，沙子",
            "ipa": "sænd",
            "pos": "名词",
            "en": "The sand is soft.",
            "cn": "沙子很软。"
          },
          {
            "w": "join",
            "zh": "参与；加入到……之中",
            "ipa": "dʒɔɪn",
            "pos": "动词",
            "en": "Can I join your game?",
            "cn": "我能加入你们的游戏吗？"
          },
          {
            "w": "meet",
            "zh": "（与……）见面",
            "ipa": "miːt",
            "pos": "动词",
            "en": "I meet my friend at school.",
            "cn": "我在学校见到我的朋友。"
          },
          {
            "w": "her",
            "zh": "她的",
            "ipa": "hɜː",
            "pos": "代词",
            "en": "This is her new dress.",
            "cn": "这是她的新裙子。"
          },
          {
            "w": "we",
            "zh": "我们",
            "ipa": "wi",
            "pos": "代词",
            "en": "We are good friends.",
            "cn": "我们是好朋友。"
          },
          {
            "w": "play in the sand",
            "zh": "玩沙子",
            "ipa": "pleɪ ɪn ðə sænd",
            "pos": "动词短语",
            "en": "The kids play in the sand.",
            "cn": "孩子们在玩沙子。"
          },
          {
            "w": "play beach volleyball",
            "zh": "玩沙滩排球",
            "ipa": "pleɪ biːtʃ ˈvɒlibɔːl",
            "pos": "动词短语",
            "en": "They play beach volleyball together.",
            "cn": "他们一起打沙滩排球。"
          }
        ]
      },
      {
        "no": 3,
        "title": "What do we wear?",
        "cn": "我们穿什么？",
        "words": [
          {
            "w": "sweater",
            "zh": "毛衣",
            "ipa": "ˈswetə",
            "pos": "名词",
            "en": "Mum buys a red sweater.",
            "cn": "妈妈买了一件红毛衣。",
            "syl": "swea·ter"
          },
          {
            "w": "T-shirt",
            "zh": "T恤衫；短袖汗衫",
            "ipa": "ˈtiːʃɜːt",
            "pos": "名词",
            "en": "He wears a white T-shirt.",
            "cn": "他穿着白色T恤。"
          },
          {
            "w": "skirt",
            "zh": "短裙；半身裙",
            "ipa": "skɜːt",
            "pos": "名词",
            "en": "The skirt is very nice.",
            "cn": "这条裙子很漂亮。"
          },
          {
            "w": "dress",
            "zh": "连衣裙",
            "ipa": "dres",
            "pos": "名词",
            "en": "She has a pink dress.",
            "cn": "她有一条粉色连衣裙。"
          },
          {
            "w": "shirt",
            "zh": "衬衫",
            "ipa": "ʃɜːt",
            "pos": "名词",
            "en": "Dad wears a blue shirt.",
            "cn": "爸爸穿着蓝衬衫。"
          },
          {
            "w": "trousers",
            "zh": "裤子",
            "ipa": "ˈtraʊzəz",
            "pos": "名词",
            "en": "These trousers are too long.",
            "cn": "这条裤子太长了。",
            "syl": "trou·sers"
          },
          {
            "w": "shorts",
            "zh": "短裤",
            "ipa": "ʃɔːts",
            "pos": "名词",
            "en": "I wear shorts in summer.",
            "cn": "我夏天穿短裤。"
          },
          {
            "w": "coat",
            "zh": "外套；外衣；大衣",
            "ipa": "kəʊt",
            "pos": "名词",
            "en": "Put on your warm coat.",
            "cn": "穿上你暖和的外套。"
          },
          {
            "w": "cap",
            "zh": "帽子",
            "ipa": "kæp",
            "pos": "名词",
            "en": "He has a new cap.",
            "cn": "他有一顶新帽子。"
          },
          {
            "w": "shoes",
            "zh": "鞋子",
            "ipa": "ʃuːz",
            "pos": "名词",
            "en": "My shoes are under the bed.",
            "cn": "我的鞋子在床底下。"
          },
          {
            "w": "student",
            "zh": "学生",
            "ipa": "ˈstjuːdnt",
            "pos": "名词",
            "en": "We are students at school.",
            "cn": "我们在学校是学生。",
            "syl": "stu·dent"
          },
          {
            "w": "wear",
            "zh": "穿；戴；佩戴",
            "ipa": "weə",
            "pos": "动词",
            "en": "I wear a uniform at school.",
            "cn": "我在学校穿校服。"
          },
          {
            "w": "school",
            "zh": "学校",
            "ipa": "skuːl",
            "pos": "名词",
            "en": "We go to school by bus.",
            "cn": "我们坐公交车去学校。"
          },
          {
            "w": "different",
            "zh": "不同的",
            "ipa": "ˈdɪfrənt",
            "pos": "形容词",
            "en": "We have different bags.",
            "cn": "我们的书包不一样。",
            "syl": "dif·fer·ent"
          },
          {
            "w": "clothes",
            "zh": "衣服",
            "ipa": "kləʊðz",
            "pos": "名词",
            "en": "I wash my clothes.",
            "cn": "我自己洗衣服。"
          },
          {
            "w": "uniform",
            "zh": "制服",
            "ipa": "ˈjuːnɪfɔːm",
            "pos": "名词",
            "en": "Our school uniform is blue.",
            "cn": "我们的校服是蓝色的。",
            "syl": "u·ni·form"
          },
          {
            "w": "whose",
            "zh": "谁的",
            "ipa": "huːz",
            "pos": "代词",
            "en": "Whose bag is this?",
            "cn": "这是谁的书包？"
          },
          {
            "w": "around the world",
            "zh": "在世界各地",
            "ipa": "əˈraʊnd ðə wɜːld",
            "pos": "介词短语",
            "en": "People around the world are friendly.",
            "cn": "世界各地的人都很友好。"
          },
          {
            "w": "take a look",
            "zh": "看一看",
            "ipa": "teɪk ə lʊk",
            "pos": "动词短语",
            "en": "Take a look at my picture.",
            "cn": "看一看我的画。"
          },
          {
            "w": "a pair of",
            "zh": "一条；一双；一对",
            "ipa": "ə peə ɒv",
            "pos": "量词短语",
            "en": "I need a pair of shoes.",
            "cn": "我需要一双鞋。"
          }
        ]
      },
      {
        "no": 4,
        "title": "What sounds can we hear?",
        "cn": "我们能听到什么声音？",
        "words": [
          {
            "w": "grass",
            "zh": "草",
            "ipa": "ɡrɑːs",
            "pos": "名词",
            "en": "The grass is green.",
            "cn": "草是绿的。"
          },
          {
            "w": "river",
            "zh": "河；江",
            "ipa": "ˈrɪvə",
            "pos": "名词",
            "en": "A fish swims in the river.",
            "cn": "一条鱼在河里游。",
            "syl": "ri·ver"
          },
          {
            "w": "hear",
            "zh": "听见",
            "ipa": "hɪə",
            "pos": "动词",
            "en": "I hear a bird sing.",
            "cn": "我听见鸟叫。"
          },
          {
            "w": "bird",
            "zh": "鸟",
            "ipa": "bɜːd",
            "pos": "名词",
            "en": "The bird is in the tree.",
            "cn": "鸟在树上。"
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
            "w": "bee",
            "zh": "蜜蜂",
            "ipa": "biː",
            "pos": "名词",
            "en": "A bee is on the flower.",
            "cn": "一只蜜蜂在花朵上。"
          },
          {
            "w": "lake",
            "zh": "湖；湖泊",
            "ipa": "leɪk",
            "pos": "名词",
            "en": "The lake is very clean.",
            "cn": "湖水很清。"
          },
          {
            "w": "chirp",
            "zh": "（鸟叫声）啾啾叫",
            "ipa": "tʃɜːp",
            "pos": "动词",
            "en": "Birds chirp in the morning.",
            "cn": "鸟儿早上啾啾叫。"
          },
          {
            "w": "buzz",
            "zh": "（蜜蜂声）嗡嗡叫",
            "ipa": "bʌz",
            "pos": "动词",
            "en": "The bee buzzes around me.",
            "cn": "蜜蜂在我身边嗡嗡叫。"
          },
          {
            "w": "by",
            "zh": "在……旁边",
            "ipa": "baɪ",
            "pos": "介词",
            "en": "She sits by the window.",
            "cn": "她坐在窗户旁边。"
          },
          {
            "w": "swish",
            "zh": "（风声）沙沙响",
            "ipa": "swɪʃ",
            "pos": "动词",
            "en": "Leaves swish in the wind.",
            "cn": "树叶在风中沙沙响。"
          },
          {
            "w": "blow",
            "zh": "刮；吹",
            "ipa": "bləʊ",
            "pos": "动词",
            "en": "The wind blows hard.",
            "cn": "风刮得很大。"
          },
          {
            "w": "quack",
            "zh": "（鸭叫声）嘎嘎叫",
            "ipa": "kwæk",
            "pos": "名词",
            "en": "The duck quacks near the lake.",
            "cn": "鸭子在湖边嘎嘎叫。"
          },
          {
            "w": "past",
            "zh": "经过",
            "ipa": "pɑːst",
            "pos": "介词",
            "en": "He walks past the shop.",
            "cn": "他走过商店。"
          },
          {
            "w": "walk",
            "zh": "走；行走",
            "ipa": "wɔːk",
            "pos": "动词",
            "en": "I walk to school every day.",
            "cn": "我每天步行上学。"
          },
          {
            "w": "along",
            "zh": "沿着；顺着",
            "ipa": "əˈlɒŋ",
            "pos": "介词",
            "en": "We walk along the path.",
            "cn": "我们沿着小路走。"
          },
          {
            "w": "path",
            "zh": "小路；小径",
            "ipa": "pɑːθ",
            "pos": "名词",
            "en": "The path is near the river.",
            "cn": "小路在河边。"
          },
          {
            "w": "pitter-patter",
            "zh": "（雨声）滴答声",
            "ipa": "ˈpɪtəˌpætə",
            "pos": "名词",
            "en": "We hear pitter-patter in the night.",
            "cn": "夜里我们听到滴滴答答的雨声。",
            "syl": "pit·ter·pat·ter"
          },
          {
            "w": "time",
            "zh": "时间",
            "ipa": "taɪm",
            "pos": "名词",
            "en": "We have music time.",
            "cn": "我们有音乐时间。"
          },
          {
            "w": "again",
            "zh": "再一次；又一次",
            "ipa": "əˈɡen",
            "pos": "副词",
            "en": "Can you say it again?",
            "cn": "你能再说一遍吗？",
            "syl": "a·gain"
          },
          {
            "w": "sound",
            "zh": "听起来；令人觉得",
            "ipa": "saʊnd",
            "pos": "动词",
            "en": "It sounds like a bird.",
            "cn": "这听起来像鸟叫。"
          },
          {
            "w": "go outside",
            "zh": "去外面",
            "ipa": "ɡəʊ ˌaʊtˈsaɪd",
            "pos": "动词短语",
            "en": "Let's go outside and play.",
            "cn": "我们出去玩吧。"
          },
          {
            "w": "go home",
            "zh": "回家",
            "ipa": "ɡəʊ həʊm",
            "pos": "动词短语",
            "en": "I go home at four.",
            "cn": "我四点回家。"
          }
        ]
      },
      {
        "no": 5,
        "title": "Where can we see colours?",
        "cn": "我们在哪里能看到颜色？",
        "words": [
          {
            "w": "where",
            "zh": "哪里",
            "ipa": "weə",
            "pos": "副词",
            "en": "Where is my pen?",
            "cn": "我的钢笔在哪里？"
          },
          {
            "w": "colour",
            "zh": "颜色",
            "ipa": "ˈkʌlə",
            "pos": "名词",
            "en": "What colour is it?",
            "cn": "它是什么颜色？"
          },
          {
            "w": "pink",
            "zh": "粉红的；粉红色",
            "ipa": "pɪŋk",
            "pos": "形容词",
            "en": "I like the pink flower.",
            "cn": "我喜欢这朵粉色的花。"
          },
          {
            "w": "blue",
            "zh": "蓝色的；蓝色",
            "ipa": "bluː",
            "pos": "形容词",
            "en": "The sky is blue.",
            "cn": "天空是蓝色的。"
          },
          {
            "w": "red",
            "zh": "红色的；红色",
            "ipa": "red",
            "pos": "形容词",
            "en": "An apple is red.",
            "cn": "苹果是红色的。"
          },
          {
            "w": "brown",
            "zh": "棕色的；棕色",
            "ipa": "braʊn",
            "pos": "形容词",
            "en": "The dog is brown.",
            "cn": "这只狗是棕色的。"
          },
          {
            "w": "black",
            "zh": "黑色的；黑色",
            "ipa": "blæk",
            "pos": "形容词",
            "en": "The cat is black.",
            "cn": "这只猫是黑色的。"
          },
          {
            "w": "white",
            "zh": "白色的；白色",
            "ipa": "waɪt",
            "pos": "形容词",
            "en": "Snow is white.",
            "cn": "雪是白色的。"
          },
          {
            "w": "purple",
            "zh": "紫色的；紫色",
            "ipa": "ˈpɜːpl",
            "pos": "形容词",
            "en": "She has a purple bag.",
            "cn": "她有一个紫色书包。",
            "syl": "pur·ple"
          },
          {
            "w": "green",
            "zh": "绿色的；绿色",
            "ipa": "ɡriːn",
            "pos": "形容词",
            "en": "The leaves are green.",
            "cn": "叶子是绿色的。"
          },
          {
            "w": "orange",
            "zh": "橘黄色的；橘黄色",
            "ipa": "ˈɒrɪndʒ",
            "pos": "形容词",
            "en": "I eat an orange.",
            "cn": "我吃了一个橙子。",
            "syl": "or·ange"
          },
          {
            "w": "yellow",
            "zh": "黄色的；黄色",
            "ipa": "ˈjeləʊ",
            "pos": "形容词",
            "en": "The banana is yellow.",
            "cn": "香蕉是黄色的。",
            "syl": "yel·low"
          },
          {
            "w": "snow",
            "zh": "雪",
            "ipa": "snəʊ",
            "pos": "名词",
            "en": "There is much snow today.",
            "cn": "今天雪很多。"
          },
          {
            "w": "tree",
            "zh": "树；树木",
            "ipa": "triː",
            "pos": "名词",
            "en": "The tree is very tall.",
            "cn": "这棵树很高。"
          },
          {
            "w": "out",
            "zh": "在室外",
            "ipa": "aʊt",
            "pos": "副词",
            "en": "Let's go out and run.",
            "cn": "我们出去跑跑吧。"
          },
          {
            "w": "garden",
            "zh": "花园",
            "ipa": "ˈɡɑːdn",
            "pos": "名词",
            "en": "Mom grows flowers in the garden.",
            "cn": "妈妈在花园里种花。",
            "syl": "gar·den"
          },
          {
            "w": "up",
            "zh": "向上；在上面",
            "ipa": "ʌp",
            "pos": "介词",
            "en": "Look up at the sky.",
            "cn": "抬头看天空。"
          },
          {
            "w": "there",
            "zh": "表示存在或发生",
            "ipa": "ðeə",
            "pos": "代词",
            "en": "There are many birds there.",
            "cn": "那里有很多鸟。"
          },
          {
            "w": "butterfly",
            "zh": "蝴蝶",
            "ipa": "ˈbʌtəflaɪ",
            "pos": "名词",
            "en": "A butterfly is on the flower.",
            "cn": "一只蝴蝶停在花上。",
            "syl": "but·ter·fly"
          },
          {
            "w": "lizard",
            "zh": "蜥蜴",
            "ipa": "ˈlɪzəd",
            "pos": "名词",
            "en": "The lizard is on the wall.",
            "cn": "蜥蜴在墙上。",
            "syl": "li·zard"
          },
          {
            "w": "now",
            "zh": "现在",
            "ipa": "naʊ",
            "pos": "副词",
            "en": "I am doing homework now.",
            "cn": "我现在在做作业。"
          },
          {
            "w": "problem",
            "zh": "难题；困难",
            "ipa": "ˈprɒbləm",
            "pos": "名词",
            "en": "This problem is easy.",
            "cn": "这个难题很容易。",
            "syl": "prob·lem"
          },
          {
            "w": "sky",
            "zh": "天，天空",
            "ipa": "skaɪ",
            "pos": "名词",
            "en": "The sky is so blue.",
            "cn": "天空真蓝。"
          },
          {
            "w": "dark",
            "zh": "黑暗的，昏暗的",
            "ipa": "dɑːk",
            "pos": "形容词",
            "en": "It is dark in the room.",
            "cn": "房间里很暗。"
          },
          {
            "w": "night",
            "zh": "夜晚",
            "ipa": "naɪt",
            "pos": "名词",
            "en": "The stars shine at night.",
            "cn": "星星在夜里闪烁。"
          },
          {
            "w": "colourful",
            "zh": "五彩缤纷的",
            "ipa": "ˈkʌləfl",
            "pos": "形容词",
            "en": "The garden is colourful.",
            "cn": "花园五彩缤纷。",
            "syl": "colour·ful"
          },
          {
            "w": "firework",
            "zh": "烟花",
            "ipa": "ˈfaɪəwɜːk",
            "pos": "名词",
            "en": "We watch fireworks at night.",
            "cn": "我们晚上看烟花。",
            "syl": "fire·work"
          }
        ]
      },
      {
        "no": 6,
        "title": "What are our homes like?",
        "cn": "我们的家是什么样的？",
        "words": [
          {
            "w": "kitchen",
            "zh": "厨房",
            "ipa": "ˈkɪtʃɪn",
            "pos": "名词",
            "en": "Mum cooks in the kitchen.",
            "cn": "妈妈在厨房做饭。",
            "syl": "kit·chen"
          },
          {
            "w": "bathroom",
            "zh": "浴室；盥洗室",
            "ipa": "ˈbɑːθruːm",
            "pos": "名词",
            "en": "The bathroom is small.",
            "cn": "浴室很小。",
            "syl": "bath·room"
          },
          {
            "w": "bedroom",
            "zh": "卧室",
            "ipa": "ˈbedruːm",
            "pos": "名词",
            "en": "My bedroom is clean.",
            "cn": "我的卧室很干净。",
            "syl": "bed·room"
          },
          {
            "w": "dining room",
            "zh": "餐厅",
            "ipa": "ˈdaɪnɪŋ ruːm",
            "pos": "名词短语",
            "en": "We eat in the dining room.",
            "cn": "我们在餐厅吃饭。"
          },
          {
            "w": "living room",
            "zh": "客厅；起居室",
            "ipa": "ˈlɪvɪŋ ruːm",
            "pos": "名词短语",
            "en": "Dad watches TV in the living room.",
            "cn": "爸爸在客厅看电视。"
          },
          {
            "w": "study",
            "zh": "书房",
            "ipa": "ˈstʌdi",
            "pos": "名词",
            "en": "Dad reads in the study.",
            "cn": "爸爸在书房看书。",
            "syl": "stu·dy"
          },
          {
            "w": "desk",
            "zh": "书桌",
            "ipa": "desk",
            "pos": "名词",
            "en": "The book is on the desk.",
            "cn": "书在书桌上。"
          },
          {
            "w": "chair",
            "zh": "椅子",
            "ipa": "tʃeə",
            "pos": "名词",
            "en": "The chair is near the desk.",
            "cn": "椅子在书桌旁。"
          },
          {
            "w": "sofa",
            "zh": "长沙发",
            "ipa": "ˈsəʊfə",
            "pos": "名词",
            "en": "We sit on the sofa.",
            "cn": "我们坐在沙发上。",
            "syl": "so·fa"
          },
          {
            "w": "room",
            "zh": "房间",
            "ipa": "ruːm",
            "pos": "名词",
            "en": "This is my room.",
            "cn": "这是我的房间。"
          },
          {
            "w": "from",
            "zh": "从；来自",
            "ipa": "frɒm",
            "pos": "介词",
            "en": "I am from Shenzhen.",
            "cn": "我来自深圳。"
          },
          {
            "w": "new",
            "zh": "新的",
            "ipa": "njuː",
            "pos": "形容词",
            "en": "I have a new bike.",
            "cn": "我有一辆新自行车。"
          },
          {
            "w": "dear",
            "zh": "亲爱的（用于信函抬头）",
            "ipa": "dɪə",
            "pos": "形容词",
            "en": "Dear Mum, I love you.",
            "cn": "亲爱的妈妈，我爱你。"
          },
          {
            "w": "show",
            "zh": "展示；显示",
            "ipa": "ʃəʊ",
            "pos": "动词",
            "en": "Let me show you my room.",
            "cn": "让我给你展示我的房间。"
          },
          {
            "w": "write",
            "zh": "写字；写作",
            "ipa": "raɪt",
            "pos": "动词",
            "en": "I write a letter to Grandma.",
            "cn": "我给奶奶写了一封信。"
          },
          {
            "w": "window",
            "zh": "窗户",
            "ipa": "ˈwɪndəʊ",
            "pos": "名词",
            "en": "The window is big.",
            "cn": "窗户很大。",
            "syl": "win·dow"
          },
          {
            "w": "wish",
            "zh": "祝愿",
            "ipa": "wɪʃ",
            "pos": "动词",
            "en": "I wish you a happy day.",
            "cn": "祝你度过快乐的一天。"
          },
          {
            "w": "in front of",
            "zh": "在……前面",
            "ipa": "ɪn frʌnt ɒv",
            "pos": "介词短语",
            "en": "The tree is in front of the house.",
            "cn": "树在房子前面。"
          },
          {
            "w": "look out of",
            "zh": "向……外看",
            "ipa": "lʊk aʊt ɒv",
            "pos": "动词短语",
            "en": "I look out of the window.",
            "cn": "我向窗外看。"
          },
          {
            "w": "teddy bear",
            "zh": "泰迪熊",
            "ipa": "ˈtedi beə",
            "pos": "名词短语",
            "en": "The teddy bear is soft.",
            "cn": "这只泰迪熊很软。"
          }
        ]
      },
      {
        "no": 7,
        "title": "What do we do at school?",
        "cn": "我们在学校做什么？",
        "words": [
          {
            "w": "welcome",
            "zh": "欢迎",
            "ipa": "ˈwelkəm",
            "pos": "名词",
            "en": "Welcome to our school!",
            "cn": "欢迎来到我们学校！",
            "syl": "wel·come"
          },
          {
            "w": "classroom",
            "zh": "教室",
            "ipa": "ˈklɑːsruːm",
            "pos": "名词",
            "en": "Our classroom is big.",
            "cn": "我们教室很大。",
            "syl": "class·room"
          },
          {
            "w": "computer room",
            "zh": "电脑室",
            "ipa": "kəmˈpjuːtə ruːm",
            "pos": "名词短语",
            "en": "I like the computer room.",
            "cn": "我喜欢电脑室。"
          },
          {
            "w": "toilet",
            "zh": "厕所；卫生间",
            "ipa": "ˈtɔɪlət",
            "pos": "名词",
            "en": "The toilet is over there.",
            "cn": "厕所在那边。",
            "syl": "toi·let"
          },
          {
            "w": "sports ground",
            "zh": "操场",
            "ipa": "ˈspɔːts ɡraʊnd",
            "pos": "名词短语",
            "en": "We run on the sports ground.",
            "cn": "我们在操场上跑步。"
          },
          {
            "w": "library",
            "zh": "图书馆",
            "ipa": "ˈlaɪbrəri",
            "pos": "名词",
            "en": "The library has many books.",
            "cn": "图书馆有很多书。",
            "syl": "li·bra·ry"
          },
          {
            "w": "office",
            "zh": "办公室",
            "ipa": "ˈɒfɪs",
            "pos": "名词",
            "en": "Her office is near here.",
            "cn": "她的办公室在附近。",
            "syl": "of·fice"
          },
          {
            "w": "picture",
            "zh": "图画",
            "ipa": "ˈpɪktʃə",
            "pos": "名词",
            "en": "There is a picture on the wall.",
            "cn": "墙上有一幅画。",
            "syl": "pic·ture"
          },
          {
            "w": "tomorrow",
            "zh": "明天",
            "ipa": "təˈmɒrəʊ",
            "pos": "名词",
            "en": "We play football tomorrow.",
            "cn": "我们明天踢足球。",
            "syl": "to·mor·row"
          },
          {
            "w": "also",
            "zh": "也",
            "ipa": "ˈɔːlsəʊ",
            "pos": "副词",
            "en": "I also like music.",
            "cn": "我也喜欢音乐。",
            "syl": "al·so"
          },
          {
            "w": "schoolbag",
            "zh": "书包",
            "ipa": "ˈskuːlbæɡ",
            "pos": "名词",
            "en": "My schoolbag is new.",
            "cn": "我的书包是新的。",
            "syl": "school·bag"
          },
          {
            "w": "ruler",
            "zh": "直尺",
            "ipa": "ˈruːlə",
            "pos": "名词",
            "en": "I have a long ruler.",
            "cn": "我有一把长尺子。",
            "syl": "ru·ler"
          },
          {
            "w": "pencil",
            "zh": "铅笔",
            "ipa": "ˈpensl",
            "pos": "名词",
            "en": "This pencil is mine.",
            "cn": "这支铅笔是我的。",
            "syl": "pen·cil"
          },
          {
            "w": "pen",
            "zh": "钢笔",
            "ipa": "pen",
            "pos": "名词",
            "en": "May I use your pen?",
            "cn": "我可以用你的钢笔吗？"
          },
          {
            "w": "art room",
            "zh": "美术教室",
            "ipa": "ɑːt ruːm",
            "pos": "名词短语",
            "en": "We paint in the art room.",
            "cn": "我们在美术教室画画。"
          },
          {
            "w": "swimming pool",
            "zh": "游泳池",
            "ipa": "ˈswɪmɪŋ puːl",
            "pos": "名词短语",
            "en": "The swimming pool is clean.",
            "cn": "游泳池很干净。"
          },
          {
            "w": "lots of",
            "zh": "大量；很多的",
            "ipa": "lɒts əv",
            "pos": "量词短语",
            "en": "There are lots of books.",
            "cn": "有很多书。"
          },
          {
            "w": "Come and see!",
            "zh": "来看一看！",
            "ipa": "kʌm ənd siː",
            "pos": "动词短语",
            "en": "Come and see my room!",
            "cn": "快来看我的房间！"
          }
        ]
      },
      {
        "no": 8,
        "title": "What do you do on Children's Day?",
        "cn": "你在儿童节做什么？",
        "words": [
          {
            "w": "Children's Day",
            "zh": "儿童节",
            "ipa": "ˈtʃɪldrənz deɪ",
            "pos": "名词",
            "en": "We sing on Children's Day.",
            "cn": "我们在儿童节唱歌。"
          },
          {
            "w": "go to the beach",
            "zh": "去海滩",
            "ipa": "ɡəʊ tuː ðə biːtʃ",
            "pos": "动词短语",
            "en": "We go to the beach.",
            "cn": "我们去海滩。"
          },
          {
            "w": "go to the cinema",
            "zh": "（去电影院）看电影",
            "ipa": "ɡəʊ tuː ðə ˈsɪnəmə",
            "pos": "动词短语",
            "en": "Let's go to the cinema.",
            "cn": "我们去看电影吧。"
          },
          {
            "w": "go to the park",
            "zh": "去公园",
            "ipa": "ɡəʊ tuː ðə pɑːk",
            "pos": "动词短语",
            "en": "We go to the park on Sunday.",
            "cn": "我们星期天去公园。"
          },
          {
            "w": "go to the zoo",
            "zh": "去动物园",
            "ipa": "ɡəʊ tuː ðə zuː",
            "pos": "动词短语",
            "en": "They go to the zoo.",
            "cn": "他们去动物园。"
          },
          {
            "w": "go to the museum",
            "zh": "去博物馆",
            "ipa": "ɡəʊ tuː ðə mjuːˈziːəm",
            "pos": "动词短语",
            "en": "I want to go to the museum.",
            "cn": "我想去博物馆。"
          },
          {
            "w": "elephant",
            "zh": "大象",
            "ipa": "ˈelɪfənt",
            "pos": "名词",
            "en": "An elephant has a long nose.",
            "cn": "大象有长鼻子。",
            "syl": "el·e·phant"
          },
          {
            "w": "film",
            "zh": "电影",
            "ipa": "fɪlm",
            "pos": "名词",
            "en": "The film is fun.",
            "cn": "电影很有趣。"
          },
          {
            "w": "pizza",
            "zh": "比萨饼",
            "ipa": "ˈpiːtsə",
            "pos": "名词",
            "en": "We eat pizza for lunch.",
            "cn": "我们午饭吃比萨。",
            "syl": "piz·za"
          },
          {
            "w": "shop",
            "zh": "商店",
            "ipa": "ʃɒp",
            "pos": "名词",
            "en": "Mum buys fruit at the shop.",
            "cn": "妈妈在商店买水果。"
          },
          {
            "w": "eat",
            "zh": "吃",
            "ipa": "iːt",
            "pos": "动词",
            "en": "We eat cake at the party.",
            "cn": "我们在聚会上吃蛋糕。"
          },
          {
            "w": "classmate",
            "zh": "同班同学",
            "ipa": "ˈklɑːsmeɪt",
            "pos": "名词",
            "en": "My classmate is very nice.",
            "cn": "我的同班同学很好。",
            "syl": "class·mate"
          },
          {
            "w": "do a survey",
            "zh": "做调查",
            "ipa": "duː ə ˈsɜːveɪ",
            "pos": "动词短语",
            "en": "We do a survey in class.",
            "cn": "我们在课上做调查。"
          },
          {
            "w": "science museum",
            "zh": "科技馆",
            "ipa": "ˈsaɪəns mjuːˈziːəm",
            "pos": "名词短语",
            "en": "The science museum is great.",
            "cn": "科技馆很棒。"
          }
        ]
      }
    ]
  },
  {
    "id": "hj-sz-3a",
    "grade": 3,
    "term": "上",
    "publisher": "沪教版（深圳）",
    "group": "学校教材",
    "name": "沪教版（深圳）三年级上册",
    "note": "8个单元·共166个词条（含短语与交际句，其中单词约149个）。词表来源：教习网·英语朗读宝（yyld.51jiaoxi.com）与英语朗读宝（yy.suyang123.com）2026沪教版（深圳）三年级上册单词表，两站逐单元互核一致；单元结构与词数（166词）另与公众号《深圳沪教版三年级上册英语单词默写表（全166词）》（2026-09）吻合，单元标题为2024审定新版命名风格（Unit 1 How do we feel? 等），已排除旧版（hello/Miss/Mr 单元）来源。按公开教辅整理，和课本有出入以课本为准；例句自拟。个别来源将Unit 1作 How do you feel? 且含 you/are/not/start/again 等词、evening 归入Unit 1，与本表略有出入，以课本为准。",
    "units": [
      {
        "no": 1,
        "title": "How do we feel?",
        "cn": "我们感觉如何？",
        "words": [
          {
            "w": "happy",
            "zh": "开心的",
            "ipa": "/ˈhæpi/",
            "pos": "形容词",
            "en": "I am very happy today.",
            "cn": "我今天很开心。",
            "syl": "hap·py"
          },
          {
            "w": "sad",
            "zh": "伤心的",
            "ipa": "/sæd/",
            "pos": "形容词",
            "en": "The boy looks very sad.",
            "cn": "那个男孩看起来很难过。"
          },
          {
            "w": "angry",
            "zh": "生气的",
            "ipa": "/ˈæŋɡri/",
            "pos": "形容词",
            "en": "Don't be angry with me.",
            "cn": "别生我的气。",
            "syl": "an·gry"
          },
          {
            "w": "tired",
            "zh": "疲倦的",
            "ipa": "/ˈtaɪəd/",
            "pos": "形容词",
            "en": "I am tired after school.",
            "cn": "放学后我累了。"
          },
          {
            "w": "boy",
            "zh": "男孩",
            "ipa": "/bɔɪ/",
            "pos": "名词",
            "en": "The boy can run fast.",
            "cn": "那个男孩跑得很快。"
          },
          {
            "w": "girl",
            "zh": "女孩",
            "ipa": "/ɡɜːl/",
            "pos": "名词",
            "en": "A little girl is singing.",
            "cn": "一个小女孩在唱歌。"
          },
          {
            "w": "I",
            "zh": "我",
            "ipa": "/aɪ/",
            "pos": "代词",
            "en": "I like my family.",
            "cn": "我喜欢我的家人。"
          },
          {
            "w": "am",
            "zh": "是",
            "ipa": "/æm/",
            "pos": "动词",
            "en": "I am a pupil.",
            "cn": "我是一名小学生。"
          },
          {
            "w": "cold",
            "zh": "冷的",
            "ipa": "/kəʊld/",
            "pos": "形容词",
            "en": "It is cold in winter.",
            "cn": "冬天很冷。"
          },
          {
            "w": "OK",
            "zh": "对；好；行",
            "ipa": "/əʊ ˈkeɪ/",
            "pos": "感叹词",
            "en": "OK, let's play together.",
            "cn": "好的，我们一起玩吧。"
          },
          {
            "w": "find",
            "zh": "找到",
            "ipa": "/faɪnd/",
            "pos": "动词",
            "en": "I can find my pencil.",
            "cn": "我能找到我的铅笔。"
          },
          {
            "w": "pencil",
            "zh": "铅笔",
            "ipa": "/ˈpensl/",
            "pos": "名词",
            "en": "This is my red pencil.",
            "cn": "这是我的红铅笔。",
            "syl": "pen·cil"
          },
          {
            "w": "too",
            "zh": "也；太",
            "ipa": "/tuː/",
            "pos": "副词",
            "en": "I am tall, too.",
            "cn": "我也很高。"
          },
          {
            "w": "well",
            "zh": "好；就这样；好啦",
            "ipa": "/wel/",
            "pos": "感叹词",
            "en": "Well, let's start now.",
            "cn": "好吧，我们现在开始吧。"
          },
          {
            "w": "now",
            "zh": "现在",
            "ipa": "/naʊ/",
            "pos": "副词",
            "en": "Let's go now.",
            "cn": "我们现在走吧。"
          },
          {
            "w": "look at the blackboard",
            "zh": "看黑板",
            "ipa": "/ˌlʊk æt ðə ˈblækbɔːd/",
            "pos": "动词短语",
            "en": "Look at the blackboard, please.",
            "cn": "请看黑板。"
          },
          {
            "w": "Good morning.",
            "zh": "上午好",
            "ipa": "/ˌɡʊd ˈmɔːnɪŋ/",
            "pos": "句子",
            "en": "Good morning, Miss Li!",
            "cn": "早上好，李老师！"
          },
          {
            "w": "How are you?",
            "zh": "你好吗？",
            "ipa": "/haʊ ɑː juː/",
            "pos": "句子",
            "en": "Hello! How are you today?",
            "cn": "你好！今天好吗？"
          },
          {
            "w": "Not so good.",
            "zh": "不太好。",
            "ipa": "/nɒt səʊ ɡʊd/",
            "pos": "句子",
            "en": "I am not so good.",
            "cn": "我不太好。"
          },
          {
            "w": "Let's close the window.",
            "zh": "我们把窗户关上吧。",
            "ipa": "/lets kləʊz ðə ˈwɪndəʊ/",
            "pos": "句子",
            "en": "Let's close the window, Tom.",
            "cn": "我们把窗户关上吧，汤姆。"
          },
          {
            "w": "Fine, thank you.",
            "zh": "很好，谢谢。",
            "ipa": "/faɪn θæŋ juː/",
            "pos": "句子",
            "en": "I am fine, thank you.",
            "cn": "我很好，谢谢。"
          }
        ]
      },
      {
        "no": 2,
        "title": "What's interesting about families?",
        "cn": "家庭有什么有趣的事？",
        "words": [
          {
            "w": "grandfather",
            "zh": "（外）祖父；爷爷；外公",
            "ipa": "/ˈɡrænfɑːðə(r)/",
            "pos": "名词",
            "en": "My grandfather reads newspapers.",
            "cn": "我爷爷看报纸。",
            "syl": "grand·fa·ther"
          },
          {
            "w": "grandpa",
            "zh": "（外）祖父；爷爷；外公（口语）",
            "ipa": "/ˈɡrænpɑː/",
            "pos": "名词",
            "en": "Grandpa is in the garden.",
            "cn": "爷爷在花园里。"
          },
          {
            "w": "grandmother",
            "zh": "（外）祖母；奶奶；外婆",
            "ipa": "/ˈɡrænmʌðə(r)/",
            "pos": "名词",
            "en": "Grandmother makes a big cake.",
            "cn": "奶奶做了一个大蛋糕。",
            "syl": "grand·mo·ther"
          },
          {
            "w": "grandma",
            "zh": "（外）祖母；奶奶；外婆（口语）",
            "ipa": "/ˈɡrænmɑː/",
            "pos": "名词",
            "en": "Grandma tells a story.",
            "cn": "奶奶讲了一个故事。"
          },
          {
            "w": "father",
            "zh": "爸爸",
            "ipa": "/ˈfɑːðə(r)/",
            "pos": "名词",
            "en": "My father is a doctor.",
            "cn": "我爸爸是医生。"
          },
          {
            "w": "mother",
            "zh": "妈妈",
            "ipa": "/ˈmʌðə(r)/",
            "pos": "名词",
            "en": "My mother likes flowers.",
            "cn": "我妈妈喜欢花。"
          },
          {
            "w": "sister",
            "zh": "姐姐；妹妹",
            "ipa": "/ˈsɪstə(r)/",
            "pos": "名词",
            "en": "My sister is ten.",
            "cn": "我妹妹十岁了。"
          },
          {
            "w": "brother",
            "zh": "哥哥；弟弟",
            "ipa": "/ˈbrʌðə(r)/",
            "pos": "名词",
            "en": "My brother has a dog.",
            "cn": "我弟弟有一只狗。"
          },
          {
            "w": "me",
            "zh": "我",
            "ipa": "/miː/",
            "pos": "代词",
            "en": "Please give it to me.",
            "cn": "请把它给我。"
          },
          {
            "w": "family",
            "zh": "家庭",
            "ipa": "/ˈfæməli/",
            "pos": "名词",
            "en": "I love my big family.",
            "cn": "我爱我的大家庭。",
            "syl": "fa·mi·ly"
          },
          {
            "w": "my",
            "zh": "我的",
            "ipa": "/maɪ/",
            "pos": "代词",
            "en": "This is my family.",
            "cn": "这是我的家人。"
          },
          {
            "w": "name",
            "zh": "名字",
            "ipa": "/neɪm/",
            "pos": "名词",
            "en": "What is your name?",
            "cn": "你叫什么名字？"
          },
          {
            "w": "is",
            "zh": "是",
            "ipa": "/ɪz/",
            "pos": "动词",
            "en": "She is my sister.",
            "cn": "她是我的妹妹。"
          },
          {
            "w": "this",
            "zh": "这；这个",
            "ipa": "/ðɪs/",
            "pos": "代词",
            "en": "This is my father.",
            "cn": "这是我的爸爸。"
          },
          {
            "w": "and",
            "zh": "和",
            "ipa": "/ænd/",
            "pos": "连词",
            "en": "Tom and I are friends.",
            "cn": "汤姆和我做朋友。"
          },
          {
            "w": "she",
            "zh": "她",
            "ipa": "/ʃiː/",
            "pos": "代词",
            "en": "She is a good girl.",
            "cn": "她是个好女孩。"
          },
          {
            "w": "he",
            "zh": "他",
            "ipa": "/hiː/",
            "pos": "代词",
            "en": "He is my brother.",
            "cn": "他是我哥哥。"
          },
          {
            "w": "who",
            "zh": "谁",
            "ipa": "/huː/",
            "pos": "代词",
            "en": "Who is that girl?",
            "cn": "那个女孩是谁？"
          },
          {
            "w": "twin",
            "zh": "双胞胎之一",
            "ipa": "/twɪn/",
            "pos": "名词",
            "en": "I have a twin brother.",
            "cn": "我有一个双胞胎兄弟。"
          },
          {
            "w": "big",
            "zh": "大的",
            "ipa": "/bɪɡ/",
            "pos": "形容词",
            "en": "The dog is very big.",
            "cn": "这只狗很大。"
          },
          {
            "w": "family tree",
            "zh": "家庭树",
            "ipa": "/ˈfæməli triː/",
            "pos": "名词短语",
            "en": "This is my family tree.",
            "cn": "这是我的家庭树。"
          },
          {
            "w": "Hi.",
            "zh": "嗨，你好。",
            "ipa": "/haɪ/",
            "pos": "句子",
            "en": "Hi, I am Kitty.",
            "cn": "嗨，我是基蒂。"
          }
        ]
      },
      {
        "no": 3,
        "title": "What do we look like?",
        "cn": "我们长什么样？",
        "words": [
          {
            "w": "head",
            "zh": "头",
            "ipa": "/hed/",
            "pos": "名词",
            "en": "Touch your head, please.",
            "cn": "请摸摸你的头。"
          },
          {
            "w": "eye",
            "zh": "眼睛",
            "ipa": "/aɪ/",
            "pos": "名词",
            "en": "The girl has big eyes.",
            "cn": "这个女孩有大眼睛。"
          },
          {
            "w": "ear",
            "zh": "耳朵",
            "ipa": "/ɪə(r)/",
            "pos": "名词",
            "en": "The rabbit has long ears.",
            "cn": "兔子有长耳朵。"
          },
          {
            "w": "mouth",
            "zh": "嘴巴",
            "ipa": "/maʊθ/",
            "pos": "名词",
            "en": "Open your mouth wide.",
            "cn": "张大你的嘴巴。"
          },
          {
            "w": "hair",
            "zh": "头发",
            "ipa": "/heə(r)/",
            "pos": "名词",
            "en": "Her hair is long.",
            "cn": "她的头发很长。"
          },
          {
            "w": "nose",
            "zh": "鼻子",
            "ipa": "/nəʊz/",
            "pos": "名词",
            "en": "I have a small nose.",
            "cn": "我有一个小鼻子。"
          },
          {
            "w": "face",
            "zh": "脸",
            "ipa": "/feɪs/",
            "pos": "名词",
            "en": "Wash your face every day.",
            "cn": "每天洗脸。"
          },
          {
            "w": "a (an)",
            "zh": "一；一个",
            "ipa": "/ə, ə(n)/",
            "pos": "冠词",
            "en": "I have a new bag.",
            "cn": "我有一个新书包。"
          },
          {
            "w": "haircut",
            "zh": "理发；发型",
            "ipa": "/ˈheəkʌt/",
            "pos": "名词",
            "en": "Tom gets a new haircut.",
            "cn": "汤姆剪了个新发型。",
            "syl": "hair·cut"
          },
          {
            "w": "your",
            "zh": "你的；你们的",
            "ipa": "/jɔː(r)/",
            "pos": "代词",
            "en": "What is your name?",
            "cn": "你叫什么名字？"
          },
          {
            "w": "long",
            "zh": "长的",
            "ipa": "/lɒŋ/",
            "pos": "形容词",
            "en": "My hair is long.",
            "cn": "我的头发很长。"
          },
          {
            "w": "but",
            "zh": "但是",
            "ipa": "/bʌt/",
            "pos": "连词",
            "en": "I am short but happy.",
            "cn": "我矮但是很开心。"
          },
          {
            "w": "like",
            "zh": "喜欢",
            "ipa": "/laɪk/",
            "pos": "动词",
            "en": "I like red apples.",
            "cn": "我喜欢红苹果。"
          },
          {
            "w": "see",
            "zh": "看见",
            "ipa": "/siː/",
            "pos": "动词",
            "en": "I can see a bird.",
            "cn": "我能看见一只鸟。"
          },
          {
            "w": "sit",
            "zh": "坐",
            "ipa": "/sɪt/",
            "pos": "动词",
            "en": "Please sit on the chair.",
            "cn": "请坐在椅子上。"
          },
          {
            "w": "on",
            "zh": "在……上",
            "ipa": "/ɒn/",
            "pos": "介词",
            "en": "The cat is on the chair.",
            "cn": "猫在椅子上。"
          },
          {
            "w": "chair",
            "zh": "椅子",
            "ipa": "/tʃeə(r)/",
            "pos": "名词",
            "en": "The chair is near the door.",
            "cn": "椅子在门附近。"
          },
          {
            "w": "please",
            "zh": "请",
            "ipa": "/pliːz/",
            "pos": "副词",
            "en": "Sit down, please.",
            "cn": "请坐下。"
          },
          {
            "w": "you",
            "zh": "你；你们",
            "ipa": "/juː/",
            "pos": "代词",
            "en": "You are my friend.",
            "cn": "你是我的朋友。"
          },
          {
            "w": "have",
            "zh": "有",
            "ipa": "/hæv/",
            "pos": "动词",
            "en": "I have a small nose.",
            "cn": "我有一个小鼻子。"
          },
          {
            "w": "short",
            "zh": "短的；个子矮的",
            "ipa": "/ʃɔːt/",
            "pos": "形容词",
            "en": "My hair is short.",
            "cn": "我的头发很短。"
          },
          {
            "w": "mum",
            "zh": "妈妈",
            "ipa": "/mʌm/",
            "pos": "名词",
            "en": "Mum is in the kitchen.",
            "cn": "妈妈在厨房里。"
          },
          {
            "w": "You look great!",
            "zh": "你看起来很棒！",
            "ipa": "/juː lʊk ɡreɪt/",
            "pos": "句子",
            "en": "You look great today!",
            "cn": "你今天看起来棒极了！"
          }
        ]
      },
      {
        "no": 4,
        "title": "How do we have fun?",
        "cn": "我们怎样玩得开心？",
        "words": [
          {
            "w": "skip",
            "zh": "跳绳",
            "ipa": "/skɪp/",
            "pos": "动词",
            "en": "I can skip very fast.",
            "cn": "我跳绳很快。"
          },
          {
            "w": "run",
            "zh": "跑",
            "ipa": "/rʌn/",
            "pos": "动词",
            "en": "The children run in the park.",
            "cn": "孩子们在公园里跑。"
          },
          {
            "w": "fly a kite",
            "zh": "放风筝",
            "ipa": "/ˌflaɪ ə ˈkaɪt/",
            "pos": "动词短语",
            "en": "Let's fly a kite together.",
            "cn": "我们一起放风筝吧。"
          },
          {
            "w": "skateboard",
            "zh": "滑滑板",
            "ipa": "/ˈskeɪtbɔːd/",
            "pos": "动词",
            "en": "He can skateboard well.",
            "cn": "他滑板滑得好。",
            "syl": "skate·board"
          },
          {
            "w": "ride a bike",
            "zh": "骑自行车",
            "ipa": "/ˌraɪd ə ˈbaɪk/",
            "pos": "动词短语",
            "en": "I can ride a bike now.",
            "cn": "我现在会骑自行车了。"
          },
          {
            "w": "child",
            "zh": "孩子",
            "ipa": "/tʃaɪld/",
            "pos": "名词",
            "en": "The child is my brother.",
            "cn": "那个孩子是我弟弟。"
          },
          {
            "w": "children",
            "zh": "孩子（复）",
            "ipa": "/ˈtʃɪldrən/",
            "pos": "名词",
            "en": "The children play in the park.",
            "cn": "孩子们在公园里玩。",
            "syl": "chil·dren"
          },
          {
            "w": "in",
            "zh": "在……里面",
            "ipa": "/ɪn/",
            "pos": "介词",
            "en": "The cat is in the room.",
            "cn": "猫在房间里。"
          },
          {
            "w": "the",
            "zh": "（表示特指）",
            "ipa": "/ðə/",
            "pos": "冠词",
            "en": "The dog is very cute.",
            "cn": "那只狗很可爱。"
          },
          {
            "w": "park",
            "zh": "公园",
            "ipa": "/pɑːk/",
            "pos": "名词",
            "en": "We play in the park.",
            "cn": "我们在公园里玩。"
          },
          {
            "w": "are",
            "zh": "是",
            "ipa": "/ɑː(r)/",
            "pos": "动词",
            "en": "They are my friends.",
            "cn": "他们是我的朋友。"
          },
          {
            "w": "can",
            "zh": "能够",
            "ipa": "/kæn/",
            "pos": "动词",
            "en": "I can run fast.",
            "cn": "我能跑得快。"
          },
          {
            "w": "fun",
            "zh": "有趣的；乐趣",
            "ipa": "/fʌn/",
            "pos": "名词",
            "en": "The park is great fun.",
            "cn": "公园很好玩。"
          },
          {
            "w": "fast",
            "zh": "快的；快；快速",
            "ipa": "/fɑːst/",
            "pos": "形容词",
            "en": "My bike is very fast.",
            "cn": "我的自行车很快。"
          },
          {
            "w": "help",
            "zh": "帮助",
            "ipa": "/help/",
            "pos": "动词",
            "en": "Let me help you.",
            "cn": "让我来帮你。"
          },
          {
            "w": "together",
            "zh": "一起",
            "ipa": "/təˈɡeðə(r)/",
            "pos": "副词",
            "en": "We play together after school.",
            "cn": "放学后我们一起玩。",
            "syl": "to·geth·er"
          },
          {
            "w": "get",
            "zh": "去取；得到；获得",
            "ipa": "/ɡet/",
            "pos": "动词",
            "en": "I can get the ball.",
            "cn": "我能拿到球。"
          },
          {
            "w": "bring",
            "zh": "带来",
            "ipa": "/brɪŋ/",
            "pos": "动词",
            "en": "Please bring your kite.",
            "cn": "请带上你的风筝。"
          },
          {
            "w": "jump",
            "zh": "跳",
            "ipa": "/dʒʌmp/",
            "pos": "动词",
            "en": "The frog can jump high.",
            "cn": "青蛙能跳得高。"
          },
          {
            "w": "Hello.",
            "zh": "喂，你好。",
            "ipa": "/həˈləʊ/",
            "pos": "句子",
            "en": "Hello, I am Peter.",
            "cn": "你好，我是彼得。"
          }
        ]
      },
      {
        "no": 5,
        "title": "What do we eat?",
        "cn": "我们吃什么？",
        "words": [
          {
            "w": "milk",
            "zh": "牛奶",
            "ipa": "/mɪlk/",
            "pos": "名词",
            "en": "I drink milk every day.",
            "cn": "我每天喝牛奶。"
          },
          {
            "w": "juice",
            "zh": "果汁",
            "ipa": "/dʒuːs/",
            "pos": "名词",
            "en": "The juice is very sweet.",
            "cn": "果汁很甜。"
          },
          {
            "w": "tomato",
            "zh": "西红柿",
            "ipa": "/təˈmɑːtəʊ/",
            "pos": "名词",
            "en": "The tomato is red.",
            "cn": "西红柿是红色的。",
            "syl": "to·ma·to"
          },
          {
            "w": "carrot",
            "zh": "胡萝卜",
            "ipa": "/ˈkærət/",
            "pos": "名词",
            "en": "The carrot is orange.",
            "cn": "胡萝卜是橙色的。",
            "syl": "car·rot"
          },
          {
            "w": "apple",
            "zh": "苹果",
            "ipa": "/ˈæpl/",
            "pos": "名词",
            "en": "I eat a red apple.",
            "cn": "我吃一个红苹果。",
            "syl": "ap·ple"
          },
          {
            "w": "banana",
            "zh": "香蕉",
            "ipa": "/bəˈnɑːnə/",
            "pos": "名词",
            "en": "The monkey likes bananas.",
            "cn": "猴子喜欢香蕉。",
            "syl": "ba·na·na"
          },
          {
            "w": "grape",
            "zh": "葡萄",
            "ipa": "/ɡreɪp/",
            "pos": "名词",
            "en": "Grapes are small and round.",
            "cn": "葡萄又小又圆。"
          },
          {
            "w": "meat",
            "zh": "肉",
            "ipa": "/miːt/",
            "pos": "名词",
            "en": "I like meat and rice.",
            "cn": "我喜欢肉和米饭。"
          },
          {
            "w": "fish",
            "zh": "鱼；鱼肉",
            "ipa": "/fɪʃ/",
            "pos": "名词",
            "en": "I can see a fish.",
            "cn": "我能看见一条鱼。"
          },
          {
            "w": "funny",
            "zh": "有趣的",
            "ipa": "/ˈfʌni/",
            "pos": "形容词",
            "en": "The clown is very funny.",
            "cn": "小丑很有趣。",
            "syl": "fun·ny"
          },
          {
            "w": "food",
            "zh": "食物",
            "ipa": "/fuːd/",
            "pos": "名词",
            "en": "The food is very nice.",
            "cn": "食物很好吃。"
          },
          {
            "w": "what",
            "zh": "什么",
            "ipa": "/wɒt/",
            "pos": "代词",
            "en": "What do you eat?",
            "cn": "你吃什么？"
          },
          {
            "w": "some",
            "zh": "一些",
            "ipa": "/sʌm/",
            "pos": "限定词",
            "en": "Please give me some food.",
            "cn": "请给我一些食物。"
          },
          {
            "w": "fruit",
            "zh": "水果",
            "ipa": "/fruːt/",
            "pos": "名词",
            "en": "I like fruit very much.",
            "cn": "我非常喜欢水果。"
          },
          {
            "w": "vegetable",
            "zh": "蔬菜",
            "ipa": "/ˈvedʒtəbl/",
            "pos": "名词",
            "en": "Eat your vegetables, please.",
            "cn": "请吃你的蔬菜。",
            "syl": "ve·ge·ta·ble"
          },
          {
            "w": "cut",
            "zh": "切",
            "ipa": "/kʌt/",
            "pos": "动词",
            "en": "Mum cuts the apple.",
            "cn": "妈妈切苹果。"
          },
          {
            "w": "we",
            "zh": "我们",
            "ipa": "/wiː/",
            "pos": "代词",
            "en": "We like hot soup.",
            "cn": "我们喜欢热汤。"
          },
          {
            "w": "no",
            "zh": "不；不是",
            "ipa": "/nəʊ/",
            "pos": "副词",
            "en": "No, I do not like it.",
            "cn": "不，我不喜欢它。"
          },
          {
            "w": "for",
            "zh": "（表示对象、用途等）给；对",
            "ipa": "/fɔː(r)/",
            "pos": "介词",
            "en": "This gift is for you.",
            "cn": "这份礼物是给你的。"
          },
          {
            "w": "yes",
            "zh": "是的",
            "ipa": "/jes/",
            "pos": "感叹词",
            "en": "Yes, I can swim.",
            "cn": "是的，我会游泳。"
          },
          {
            "w": "chicken",
            "zh": "鸡肉",
            "ipa": "/ˈtʃɪkɪn/",
            "pos": "名词",
            "en": "I eat chicken for dinner.",
            "cn": "我晚餐吃鸡肉。",
            "syl": "chick·en"
          },
          {
            "w": "soup",
            "zh": "汤",
            "ipa": "/suːp/",
            "pos": "名词",
            "en": "The soup is hot.",
            "cn": "汤很烫。"
          }
        ]
      },
      {
        "no": 6,
        "title": "What do we like about small animals?",
        "cn": "我们喜欢小动物的什么？",
        "words": [
          {
            "w": "squirrel",
            "zh": "松鼠",
            "ipa": "/ˈskwɪrəl/",
            "pos": "名词",
            "en": "The squirrel has a long tail.",
            "cn": "松鼠有一条长尾巴。",
            "syl": "squir·rel"
          },
          {
            "w": "rabbit",
            "zh": "兔子",
            "ipa": "/ˈræbɪt/",
            "pos": "名词",
            "en": "The rabbit has red eyes.",
            "cn": "兔子有红眼睛。",
            "syl": "rab·bit"
          },
          {
            "w": "cat",
            "zh": "猫",
            "ipa": "/kæt/",
            "pos": "名词",
            "en": "I have a white cat.",
            "cn": "我有一只白猫。"
          },
          {
            "w": "mouse",
            "zh": "老鼠",
            "ipa": "/maʊs/",
            "pos": "名词",
            "en": "The mouse is very small.",
            "cn": "老鼠很小。"
          },
          {
            "w": "mice",
            "zh": "老鼠（复）",
            "ipa": "/maɪs/",
            "pos": "名词",
            "en": "Two mice are playing.",
            "cn": "两只老鼠在玩。"
          },
          {
            "w": "dog",
            "zh": "狗",
            "ipa": "/dɒɡ/",
            "pos": "名词",
            "en": "The dog can run fast.",
            "cn": "狗跑得很快。"
          },
          {
            "w": "frog",
            "zh": "青蛙",
            "ipa": "/frɒɡ/",
            "pos": "名词",
            "en": "The frog can jump.",
            "cn": "青蛙会跳。"
          },
          {
            "w": "day",
            "zh": "白天；一天",
            "ipa": "/deɪ/",
            "pos": "名词",
            "en": "It is a nice day.",
            "cn": "今天天气很好。"
          },
          {
            "w": "it",
            "zh": "它",
            "ipa": "/ɪt/",
            "pos": "代词",
            "en": "It is a cute cat.",
            "cn": "它是一只可爱的猫。"
          },
          {
            "w": "nice",
            "zh": "美好的",
            "ipa": "/naɪs/",
            "pos": "形容词",
            "en": "We have a nice day.",
            "cn": "我们度过了美好的一天。"
          },
          {
            "w": "has",
            "zh": "有（have 的第三人称单数）",
            "ipa": "/hæz/",
            "pos": "动词",
            "en": "The cat has a tail.",
            "cn": "猫有一条尾巴。"
          },
          {
            "w": "small",
            "zh": "小的",
            "ipa": "/smɔːl/",
            "pos": "形容词",
            "en": "The mouse is small.",
            "cn": "老鼠很小。"
          },
          {
            "w": "cute",
            "zh": "可爱的",
            "ipa": "/kjuːt/",
            "pos": "形容词",
            "en": "The panda is cute.",
            "cn": "熊猫很可爱。"
          },
          {
            "w": "that",
            "zh": "那；那个",
            "ipa": "/ðæt/",
            "pos": "代词",
            "en": "That is my dog.",
            "cn": "那是我的狗。"
          },
          {
            "w": "they",
            "zh": "他们；她们；它们",
            "ipa": "/ðeɪ/",
            "pos": "代词",
            "en": "They are small animals.",
            "cn": "它们是小动物。"
          },
          {
            "w": "tail",
            "zh": "尾巴",
            "ipa": "/teɪl/",
            "pos": "名词",
            "en": "The monkey has a long tail.",
            "cn": "猴子有一条长尾巴。"
          },
          {
            "w": "two",
            "zh": "二；二个（人或物）",
            "ipa": "/tuː/",
            "pos": "数词",
            "en": "I have two cats.",
            "cn": "我有两只猫。"
          },
          {
            "w": "animal",
            "zh": "动物",
            "ipa": "/ˈænɪml/",
            "pos": "名词",
            "en": "Dogs are friendly animals.",
            "cn": "狗是友好的动物。",
            "syl": "an·i·mal"
          },
          {
            "w": "eat",
            "zh": "吃",
            "ipa": "/iːt/",
            "pos": "动词",
            "en": "Cats eat fish.",
            "cn": "猫吃鱼。"
          },
          {
            "w": "bad",
            "zh": "坏的",
            "ipa": "/bæd/",
            "pos": "形容词",
            "en": "He is not a bad boy.",
            "cn": "他不是个坏孩子。"
          },
          {
            "w": "bug",
            "zh": "虫子",
            "ipa": "/bʌɡ/",
            "pos": "名词",
            "en": "A small bug is on the leaf.",
            "cn": "一条小虫在叶子上。"
          }
        ]
      },
      {
        "no": 7,
        "title": "What do we know about weather?",
        "cn": "我们对天气了解多少？",
        "words": [
          {
            "w": "sunny",
            "zh": "晴朗的",
            "ipa": "/ˈsʌni/",
            "pos": "形容词",
            "en": "It is sunny today.",
            "cn": "今天是晴天。",
            "syl": "sun·ny"
          },
          {
            "w": "sun",
            "zh": "太阳",
            "ipa": "/sʌn/",
            "pos": "名词",
            "en": "The sun is bright.",
            "cn": "太阳很明亮。"
          },
          {
            "w": "windy",
            "zh": "刮风的",
            "ipa": "/ˈwɪndi/",
            "pos": "形容词",
            "en": "It is windy outside.",
            "cn": "外面刮风了。",
            "syl": "wind·y"
          },
          {
            "w": "wind",
            "zh": "风",
            "ipa": "/wɪnd/",
            "pos": "名词",
            "en": "The wind is strong.",
            "cn": "风很大。"
          },
          {
            "w": "rainy",
            "zh": "下雨的",
            "ipa": "/ˈreɪni/",
            "pos": "形容词",
            "en": "It is rainy today.",
            "cn": "今天下雨。",
            "syl": "rain·y"
          },
          {
            "w": "rain",
            "zh": "雨",
            "ipa": "/reɪn/",
            "pos": "名词",
            "en": "I can see the rain.",
            "cn": "我能看见雨。"
          },
          {
            "w": "cloudy",
            "zh": "多云的",
            "ipa": "/ˈklaʊdi/",
            "pos": "形容词",
            "en": "It is cloudy today.",
            "cn": "今天是多云的。",
            "syl": "cloud·y"
          },
          {
            "w": "cloud",
            "zh": "云",
            "ipa": "/klaʊd/",
            "pos": "名词",
            "en": "The cloud is very white.",
            "cn": "云很白。"
          },
          {
            "w": "different",
            "zh": "不同的",
            "ipa": "/ˈdɪfrənt/",
            "pos": "形容词",
            "en": "We have different hats.",
            "cn": "我们有不同的帽子。",
            "syl": "dif·fer·ent"
          },
          {
            "w": "weather",
            "zh": "天气",
            "ipa": "/ˈweðə(r)/",
            "pos": "名词",
            "en": "The weather is nice.",
            "cn": "天气很好。",
            "syl": "wea·ther"
          },
          {
            "w": "how",
            "zh": "怎样；如何",
            "ipa": "/haʊ/",
            "pos": "副词",
            "en": "How is the weather?",
            "cn": "天气怎么样？"
          },
          {
            "w": "today",
            "zh": "今天",
            "ipa": "/təˈdeɪ/",
            "pos": "名词",
            "en": "I am happy today.",
            "cn": "我今天很开心。",
            "syl": "to·day"
          },
          {
            "w": "hat",
            "zh": "帽子",
            "ipa": "/hæt/",
            "pos": "名词",
            "en": "I have a red hat.",
            "cn": "我有一顶红帽子。"
          },
          {
            "w": "plant",
            "zh": "植物",
            "ipa": "/plɑːnt/",
            "pos": "名词",
            "en": "The plant is green.",
            "cn": "这株植物是绿的。"
          },
          {
            "w": "hot",
            "zh": "热的",
            "ipa": "/hɒt/",
            "pos": "形容词",
            "en": "It is hot in summer.",
            "cn": "夏天很热。"
          },
          {
            "w": "very",
            "zh": "非常",
            "ipa": "/ˈveri/",
            "pos": "副词",
            "en": "The soup is very hot.",
            "cn": "汤很烫。"
          },
          {
            "w": "go to the park",
            "zh": "去公园",
            "ipa": "/ˌɡəʊ tə ðə ˈpɑːk/",
            "pos": "动词短语",
            "en": "Let's go to the park.",
            "cn": "我们去公园吧。"
          },
          {
            "w": "Hooray!",
            "zh": "好极了！",
            "ipa": "/hʊˈreɪ/",
            "pos": "感叹词",
            "en": "Hooray! It is sunny.",
            "cn": "好极了！天晴了。"
          },
          {
            "w": "Oh, dear!",
            "zh": "哦，天哪！",
            "ipa": "/əʊ dɪə(r)/",
            "pos": "句子",
            "en": "Oh, dear! It is raining.",
            "cn": "哦，天哪！在下雨。"
          }
        ]
      },
      {
        "no": 8,
        "title": "Why do we like birthdays?",
        "cn": "我们为什么喜欢生日？",
        "words": [
          {
            "w": "cake",
            "zh": "蛋糕",
            "ipa": "/keɪk/",
            "pos": "名词",
            "en": "The birthday cake is big.",
            "cn": "生日蛋糕很大。"
          },
          {
            "w": "candle",
            "zh": "蜡烛",
            "ipa": "/ˈkændl/",
            "pos": "名词",
            "en": "The candle is on the cake.",
            "cn": "蜡烛在蛋糕上。",
            "syl": "can·dle"
          },
          {
            "w": "gift",
            "zh": "礼物",
            "ipa": "/ɡɪft/",
            "pos": "名词",
            "en": "This gift is for you.",
            "cn": "这份礼物是给你的。"
          },
          {
            "w": "toy plane",
            "zh": "玩具飞机",
            "ipa": "/ˈtɔɪ pleɪn/",
            "pos": "名词短语",
            "en": "I have a toy plane.",
            "cn": "我有一架玩具飞机。"
          },
          {
            "w": "doll",
            "zh": "洋娃娃",
            "ipa": "/dɒl/",
            "pos": "名词",
            "en": "The doll has long hair.",
            "cn": "洋娃娃有长头发。"
          },
          {
            "w": "card",
            "zh": "卡片",
            "ipa": "/kɑːd/",
            "pos": "名词",
            "en": "Mum makes a birthday card.",
            "cn": "妈妈做了一张生日卡片。"
          },
          {
            "w": "noodles",
            "zh": "面条",
            "ipa": "/ˈnuːdlz/",
            "pos": "名词",
            "en": "I eat noodles for lunch.",
            "cn": "我午餐吃面条。",
            "syl": "noo·dles"
          },
          {
            "w": "come",
            "zh": "来",
            "ipa": "/kʌm/",
            "pos": "动词",
            "en": "Please come to my party.",
            "cn": "请来我的聚会。"
          },
          {
            "w": "love",
            "zh": "爱",
            "ipa": "/lʌv/",
            "pos": "动词",
            "en": "I love my family.",
            "cn": "我爱我的家人。"
          },
          {
            "w": "dad",
            "zh": "爸爸",
            "ipa": "/dæd/",
            "pos": "名词",
            "en": "Dad is making a cake.",
            "cn": "爸爸在做蛋糕。"
          },
          {
            "w": "afternoon",
            "zh": "下午",
            "ipa": "/ˌɑːftəˈnuːn/",
            "pos": "名词",
            "en": "We play in the afternoon.",
            "cn": "我们下午玩。",
            "syl": "af·ter·noon"
          },
          {
            "w": "share",
            "zh": "分享",
            "ipa": "/ʃeə/",
            "pos": "动词",
            "en": "I share my cake with you.",
            "cn": "我和你分享蛋糕。"
          },
          {
            "w": "his",
            "zh": "他的",
            "ipa": "/hɪz/",
            "pos": "代词",
            "en": "This is his gift.",
            "cn": "这是他的礼物。"
          },
          {
            "w": "evening",
            "zh": "傍晚；晚上",
            "ipa": "/ˈiːvnɪŋ/",
            "pos": "名词",
            "en": "The party is in the evening.",
            "cn": "聚会在晚上。",
            "syl": "eve·ning"
          },
          {
            "w": "ten years old",
            "zh": "十岁",
            "ipa": "/ˌten jɪəz ˈəʊld/",
            "pos": "短语",
            "en": "My brother is ten years old.",
            "cn": "我弟弟十岁了。"
          },
          {
            "w": "go out",
            "zh": "出去",
            "ipa": "/ˌɡəʊ ˈaʊt/",
            "pos": "动词短语",
            "en": "Let's go out and play.",
            "cn": "我们出去玩吧。"
          },
          {
            "w": "Happy birthday!",
            "zh": "生日快乐！",
            "ipa": "/ˈhæpi ˈbɜːθdeɪ/",
            "pos": "句子",
            "en": "Happy birthday, Mum!",
            "cn": "妈妈，生日快乐！"
          },
          {
            "w": "What a lovely picture!",
            "zh": "多么可爱的一幅画啊！",
            "ipa": "/wɒt ə ˈlʌvli ˈpɪktʃə(r)/",
            "pos": "句子",
            "en": "Look! What a lovely picture!",
            "cn": "看！多么可爱的画啊！"
          }
        ]
      }
    ]
  },
  {
    "id": "hj-sz-2b",
    "grade": 2,
    "term": "下",
    "publisher": "沪教版（深圳）",
    "group": "学校教材",
    "name": "沪教版（深圳）二年级下册",
    "note": "共6个单元、25个词（U1:7、U2:3、U3:3、U4:4、U5:3、U6:5）。词表按2026新版（上海教育出版社，沪教版深圳用）公开单词表整理：教习网 yyld.51jiaoxi.com 与英语朗读宝 yy.suyang123.com 逐单元核对一致，并经21世纪教育网21cnjy.com沪教牛津新二下（新教材）课件/习题及微信公众号词表文章独立互核（U2: wash/brush短语、U4: run/walk/climb/fly、U5: helpful/kind/warm、U6: farm/farmer/sleep/boy/wolf 均与课本课件一致）。注意：公开来源仅收录各单元核心词（重点 Word list 词），可能少于课本附录 Word list 全量；按公开教辅整理，和课本有出入以课本为准；例句自拟。",
    "units": [
      {
        "no": 1,
        "title": "Unit 1 What is fun about food?",
        "cn": "食物有什么乐趣？",
        "words": [
          {
            "w": "rice",
            "zh": "米饭",
            "ipa": "raɪs",
            "pos": "名词",
            "en": "I like rice for dinner.",
            "cn": "我晚饭喜欢吃米饭。"
          },
          {
            "w": "fish ball",
            "zh": "鱼丸",
            "ipa": "ˈfɪʃ bɔːl",
            "pos": "名词",
            "en": "I like fish ball soup.",
            "cn": "我喜欢鱼丸汤。"
          },
          {
            "w": "congee",
            "zh": "粥",
            "ipa": "ˈkɒndʒiː",
            "pos": "名词",
            "en": "Mum makes hot congee for me.",
            "cn": "妈妈给我做热粥。",
            "syl": "con·gee"
          },
          {
            "w": "cake",
            "zh": "蛋糕",
            "ipa": "keɪk",
            "pos": "名词",
            "en": "This cake is very nice.",
            "cn": "这个蛋糕很好吃。"
          },
          {
            "w": "bread",
            "zh": "面包",
            "ipa": "bred",
            "pos": "名词",
            "en": "I eat bread every morning.",
            "cn": "我每天早上吃面包。"
          },
          {
            "w": "baozi",
            "zh": "包子",
            "ipa": "ˈbaʊzi",
            "pos": "名词",
            "en": "I want a hot baozi.",
            "cn": "我想要一个热包子。",
            "syl": "bao·zi"
          },
          {
            "w": "dim sum",
            "zh": "点心",
            "ipa": "ˌdɪm ˈsʌm",
            "pos": "名词",
            "en": "We have dim sum on Sunday.",
            "cn": "我们星期天吃点心。"
          }
        ]
      },
      {
        "no": 2,
        "title": "Unit 2 How can we keep clean?",
        "cn": "我们怎样保持干净？",
        "words": [
          {
            "w": "wash my hands",
            "zh": "洗手",
            "ipa": "wɒʃ maɪ hændz",
            "pos": "动词短语",
            "en": "I wash my hands before dinner.",
            "cn": "我晚饭前洗手。"
          },
          {
            "w": "brush my teeth",
            "zh": "刷牙",
            "ipa": "brʌʃ maɪ tiːθ",
            "pos": "动词短语",
            "en": "I brush my teeth twice a day.",
            "cn": "我一天刷两次牙。"
          },
          {
            "w": "wash my face",
            "zh": "洗脸",
            "ipa": "wɒʃ maɪ feɪs",
            "pos": "动词短语",
            "en": "I wash my face in the morning.",
            "cn": "我早上洗脸。"
          }
        ]
      },
      {
        "no": 3,
        "title": "Unit 3 What do you do in school clubs?",
        "cn": "你在学校社团里做什么？",
        "words": [
          {
            "w": "do paper-cutting",
            "zh": "剪纸",
            "ipa": "duː ˈpeɪpə kʌtɪŋ",
            "pos": "动词短语",
            "en": "I do paper-cutting in the club.",
            "cn": "我在社团里剪纸。"
          },
          {
            "w": "do the lion dance",
            "zh": "舞狮",
            "ipa": "duː ðə ˈlaɪn dɑːns",
            "pos": "动词短语",
            "en": "They do the lion dance at school.",
            "cn": "他们在学校舞狮。"
          },
          {
            "w": "kick a shuttlecock",
            "zh": "踢毽子",
            "ipa": "kɪk ə ˈʃʌtlkɒk",
            "pos": "动词短语",
            "en": "Let's kick a shuttlecock together.",
            "cn": "我们一起踢毽子吧。",
            "syl": "shut·tle·cock"
          }
        ]
      },
      {
        "no": 4,
        "title": "Unit 4 How are people and animals different?",
        "cn": "人和动物有什么不同？",
        "words": [
          {
            "w": "run",
            "zh": "跑",
            "ipa": "rʌn",
            "pos": "动词",
            "en": "Dogs can run very fast.",
            "cn": "狗能跑得很快。"
          },
          {
            "w": "climb",
            "zh": "爬",
            "ipa": "klaɪm",
            "pos": "动词",
            "en": "The cat can climb the tree.",
            "cn": "猫会爬树。"
          },
          {
            "w": "fly",
            "zh": "飞",
            "ipa": "flaɪ",
            "pos": "动词",
            "en": "Birds can fly in the sky.",
            "cn": "鸟儿在天空中飞。"
          },
          {
            "w": "walk",
            "zh": "步行；走",
            "ipa": "wɔːk",
            "pos": "动词",
            "en": "I walk to school every day.",
            "cn": "我每天走路去上学。"
          }
        ]
      },
      {
        "no": 5,
        "title": "Unit 5 Who is your hero?",
        "cn": "谁是你的英雄？",
        "words": [
          {
            "w": "helpful",
            "zh": "乐于助人的",
            "ipa": "ˈhelpfl",
            "pos": "形容词",
            "en": "Tom is a helpful boy.",
            "cn": "汤姆是个乐于助人的男孩。",
            "syl": "help·ful"
          },
          {
            "w": "kind",
            "zh": "友好的；友善的",
            "ipa": "kaɪnd",
            "pos": "形容词",
            "en": "Our teacher is kind to us.",
            "cn": "我们的老师对我们很友善。"
          },
          {
            "w": "warm",
            "zh": "友好的；热心的",
            "ipa": "wɔːm",
            "pos": "形容词",
            "en": "Mom gives me a warm hug.",
            "cn": "妈妈给了我一个温暖的拥抱。"
          }
        ]
      },
      {
        "no": 6,
        "title": "Unit 6 Why should we be honest?",
        "cn": "我们为什么要诚实？",
        "words": [
          {
            "w": "farm",
            "zh": "农场",
            "ipa": "fɑːm",
            "pos": "名词",
            "en": "There are many animals on the farm.",
            "cn": "农场上有很多动物。"
          },
          {
            "w": "farmer",
            "zh": "农民",
            "ipa": "ˈfɑːmə(r)",
            "pos": "名词",
            "en": "The farmer works on the farm.",
            "cn": "农民在农场里干活。",
            "syl": "far·mer"
          },
          {
            "w": "sleep",
            "zh": "睡觉",
            "ipa": "sliːp",
            "pos": "动词",
            "en": "The baby sleeps in the bed.",
            "cn": "宝宝在床上睡觉。"
          },
          {
            "w": "boy",
            "zh": "男孩",
            "ipa": "bɔɪ",
            "pos": "名词",
            "en": "The boy is on the farm.",
            "cn": "男孩在农场里。"
          },
          {
            "w": "wolf",
            "zh": "狼",
            "ipa": "wʊlf",
            "pos": "名词",
            "en": "A wolf comes near the farm.",
            "cn": "一只狼靠近农场。"
          }
        ]
      }
    ]
  },
  {
    "id": "hj-sz-4b",
    "grade": 4,
    "term": "下",
    "publisher": "沪教版（深圳）",
    "group": "学校教材",
    "name": "沪教版（深圳）四年级下册",
    "note": "8个单元·共159条词条（含短语与句型，非纯单词数）。来源：①教习网·英语朗读宝2026沪教版（深圳）四下全册单词表 https://yyld.51jiaoxi.com/sixia/hjbsz_danci.html ；②粟氧教育·英语朗读宝逐单元单词表（Unit 1/3/6/8等逐条核对一致）https://yy.suyang123.com/xiaoxue/sinianji/hjbsz_xiace_words1.html 等；③微信公众号带音标词表（四下Unit 5/6/8单词、四年级下册沪教版(新)英语词汇表，核对Unit 1/5/6/8一致）；④21世纪教育网沪教版（深圳1-6年级）（新教材）单元整体教学设计与教案（印证8个单元英文标题及Unit 2/7/8核心词汇）。免责：按公开教辅整理，和课本有出入以课本为准；例句自拟（四年级水平）。拿不准的点：(1)单元中文标题为自拟翻译，来源仅给出英文标题；(2)来源页出版社栏标注'上海教育出版社（辽沈用）'，疑为网站模板错误，但单元标题、词表与深圳2026新教材（8单元问句式标题）一致；(3)21cnjy Unit 8教案将share列为核心词汇，但各词表汇总均未收录，故未收；(4)教习网'三起'版Unit 6缺exercise，深圳版与微信来源均有，已收；(5)erhu/pipa音标为民族乐器名近似转写；(6)zh释义照录来源原文，个别（如pig、open=开着的）按来源保留。",
    "units": [
      {
        "no": 1,
        "title": "Unit 1 What is your daily schedule?",
        "cn": "你的日常作息是怎样的？",
        "words": [
          {
            "w": "get up",
            "zh": "起床",
            "ipa": "ɡet ˈʌp",
            "pos": "动词短语",
            "en": "I get up at seven every day.",
            "cn": "我每天七点起床。"
          },
          {
            "w": "have breakfast",
            "zh": "吃早餐",
            "ipa": "hæv ˈbrekfəst",
            "pos": "动词短语",
            "en": "We have breakfast at home together.",
            "cn": "我们在家一起吃早餐。"
          },
          {
            "w": "go to school",
            "zh": "上学",
            "ipa": "ɡəʊ tə ˈskuːl",
            "pos": "动词短语",
            "en": "The kids go to school by bus.",
            "cn": "孩子们坐公交车上学。"
          },
          {
            "w": "have lunch",
            "zh": "吃午餐",
            "ipa": "hæv ˈlʌntʃ",
            "pos": "动词短语",
            "en": "I have lunch at school at noon.",
            "cn": "我中午在学校吃午餐。"
          },
          {
            "w": "go home",
            "zh": "回家",
            "ipa": "ɡəʊ həʊm",
            "pos": "动词短语",
            "en": "We go home after school at four.",
            "cn": "我们四点放学后回家。"
          },
          {
            "w": "have dinner",
            "zh": "吃晚餐",
            "ipa": "hæv ˈdɪnə(r)",
            "pos": "动词短语",
            "en": "My family have dinner at seven p.m.",
            "cn": "我们全家晚上七点吃晚餐。"
          },
          {
            "w": "go to bed",
            "zh": "睡觉",
            "ipa": "ɡəʊ tə ˈbed",
            "pos": "动词短语",
            "en": "I go to bed at nine o'clock.",
            "cn": "我九点上床睡觉。"
          },
          {
            "w": "daily",
            "zh": "每日的; 日常的",
            "ipa": "ˈdeɪli",
            "pos": "形容词",
            "syl": "dai·ly",
            "en": "We do daily exercises every morning.",
            "cn": "我们每天早上做日常锻炼。"
          },
          {
            "w": "schedule",
            "zh": "日程安排",
            "ipa": "ˈʃedjuːl",
            "pos": "名词",
            "syl": "sched·ule",
            "en": "My schedule is full on Monday.",
            "cn": "我星期一的日程排满了。"
          },
          {
            "w": "at",
            "zh": "在 (某时间或时刻)",
            "ipa": "æt",
            "pos": "介词",
            "en": "Let's meet at the school gate.",
            "cn": "我们在学校门口见面吧。"
          },
          {
            "w": "o'clock",
            "zh": "(表示整点) ……点钟",
            "ipa": "əˈklɒk",
            "pos": "副词",
            "syl": "o'·clock",
            "en": "School starts at eight o'clock.",
            "cn": "学校八点开始上课。"
          },
          {
            "w": "half",
            "zh": "(时间) ……点半",
            "ipa": "hɑːf",
            "pos": "名词",
            "en": "I get up at half past six.",
            "cn": "我六点半起床。"
          },
          {
            "w": "little",
            "zh": "年幼的",
            "ipa": "ˈlɪtl",
            "pos": "形容词",
            "en": "The little girl can sing well.",
            "cn": "这个小姑娘唱歌很好听。"
          },
          {
            "w": "drink",
            "zh": "喝; 饮",
            "ipa": "drɪŋk",
            "pos": "动词",
            "en": "I drink milk every morning.",
            "cn": "我每天早上喝牛奶。"
          },
          {
            "w": "lesson",
            "zh": "课",
            "ipa": "ˈlesn",
            "pos": "名词",
            "syl": "les·son",
            "en": "We have an English lesson today.",
            "cn": "我们今天有一节英语课。"
          },
          {
            "w": "draw",
            "zh": "画",
            "ipa": "drɔː",
            "pos": "动词",
            "en": "Please draw a picture of your family.",
            "cn": "请画一张你家人的画。"
          },
          {
            "w": "quarter",
            "zh": "15 分钟; 一刻钟",
            "ipa": "ˈkwɔːtə(r)",
            "pos": "名词",
            "syl": "quar·ter",
            "en": "It's a quarter past eight now.",
            "cn": "现在是八点一刻。"
          },
          {
            "w": "Miss",
            "zh": "小姐",
            "ipa": "mɪs",
            "pos": "名词",
            "en": "Miss Li is our new teacher.",
            "cn": "李老师是我们的新老师。"
          },
          {
            "w": "brush my teeth",
            "zh": "刷牙",
            "ipa": "brʌʃ maɪ ˈtiːθ",
            "pos": "动词短语",
            "en": "I brush my teeth twice a day.",
            "cn": "我一天刷两次牙。"
          },
          {
            "w": "wash my face",
            "zh": "洗脸",
            "ipa": "wɒʃ maɪ feɪs",
            "pos": "动词短语",
            "en": "Wash your face before every meal.",
            "cn": "每顿饭前洗脸。"
          },
          {
            "w": "Good night, kids!",
            "zh": "晚安, 孩子们!",
            "ipa": "ɡʊd naɪt kɪdz",
            "pos": "告别用语",
            "en": "Good night, kids! See you tomorrow.",
            "cn": "晚安，孩子们！明天见。"
          }
        ]
      },
      {
        "no": 2,
        "title": "Unit 2 What do we like about school?",
        "cn": "我们学校有什么吸引我们的？",
        "words": [
          {
            "w": "Chinese",
            "zh": "(学科) 语文",
            "ipa": "ˌtʃaɪˈniːz",
            "pos": "名词",
            "syl": "Chi·nese",
            "en": "Chinese is my favourite subject.",
            "cn": "语文是我最喜欢的科目。"
          },
          {
            "w": "Maths",
            "zh": "(学科) 数学",
            "ipa": "mæθs",
            "pos": "名词",
            "en": "We have Maths on Monday morning.",
            "cn": "我们周一上午有数学课。"
          },
          {
            "w": "English",
            "zh": "(学科) 英语",
            "ipa": "ˈɪŋɡlɪʃ",
            "pos": "名词",
            "syl": "Eng·lish",
            "en": "Our English teacher is very kind.",
            "cn": "我们的英语老师很友善。"
          },
          {
            "w": "PE",
            "zh": "(学科) 体育",
            "ipa": "ˌpiː ˈiː",
            "pos": "名词",
            "en": "PE is fun and healthy for us.",
            "cn": "体育对我们既有趣又健康。"
          },
          {
            "w": "Music",
            "zh": "(学科) 音乐",
            "ipa": "ˈmjuːzɪk",
            "pos": "名词",
            "syl": "mu·sic",
            "en": "I sing English songs in Music class.",
            "cn": "我在音乐课上唱英文歌。"
          },
          {
            "w": "Art",
            "zh": "(学科) 美术",
            "ipa": "ɑːt",
            "pos": "名词",
            "en": "We paint pictures in Art class.",
            "cn": "我们在美术课上画画。"
          },
          {
            "w": "IT",
            "zh": "(学科) 信息技术",
            "ipa": "ˌaɪ ˈtiː",
            "pos": "名词",
            "en": "The IT room has many computers.",
            "cn": "信息技术室里有很多电脑。"
          },
          {
            "w": "Science",
            "zh": "(学科) 科学",
            "ipa": "ˈsaɪəns",
            "pos": "名词",
            "syl": "sci·ence",
            "en": "Science class is interesting and useful.",
            "cn": "科学课有趣又有用。"
          },
          {
            "w": "club",
            "zh": "俱乐部; 社团",
            "ipa": "klʌb",
            "pos": "名词",
            "en": "I join the football club at school.",
            "cn": "我在学校参加了足球俱乐部。"
          },
          {
            "w": "student",
            "zh": "学生",
            "ipa": "ˈstjuːdnt",
            "pos": "名词",
            "syl": "stu·dent",
            "en": "Every student should love the school.",
            "cn": "每个学生都应该热爱学校。"
          },
          {
            "w": "different",
            "zh": "不同的",
            "ipa": "ˈdɪfrənt",
            "pos": "形容词",
            "syl": "dif·fer·ent",
            "en": "We have different favourite subjects.",
            "cn": "我们有不同的最喜欢的科目。"
          },
          {
            "w": "subject",
            "zh": "科目",
            "ipa": "ˈsʌbdʒɪkt",
            "pos": "名词",
            "syl": "sub·ject",
            "en": "What subject do you like best?",
            "cn": "你最喜欢什么科目？"
          },
          {
            "w": "class",
            "zh": "课; 班级",
            "ipa": "klɑːs",
            "pos": "名词",
            "en": "Our class has forty students.",
            "cn": "我们班有四十个学生。"
          },
          {
            "w": "pig",
            "zh": "猪",
            "ipa": "pɪɡ",
            "pos": "名词",
            "en": "The little pig runs very fast.",
            "cn": "小猪跑得很快。"
          },
          {
            "w": "timetable",
            "zh": "时间表",
            "ipa": "ˈtaɪmteɪbl",
            "pos": "名词",
            "syl": "time·ta·ble",
            "en": "Look at our weekly timetable carefully.",
            "cn": "仔细看看我们的每周课程表。"
          },
          {
            "w": "raise the national flag",
            "zh": "升国旗",
            "ipa": "reɪz ðə ˈnæʃnəl flæɡ",
            "pos": "动词短语",
            "en": "We raise the national flag on Monday.",
            "cn": "我们星期一升国旗。"
          },
          {
            "w": "work out",
            "zh": "解决; 算出",
            "ipa": "wɜːk aʊt",
            "pos": "动词短语",
            "en": "I can work out this math problem.",
            "cn": "我能算出这道数学题。"
          },
          {
            "w": "after school",
            "zh": "放学后",
            "ipa": "ˈɑːftə skuːl",
            "pos": "介词短语",
            "en": "We play ball games after school.",
            "cn": "放学后我们打球。"
          },
          {
            "w": "put on a play",
            "zh": "演出戏剧",
            "ipa": "pʊt ɒn ə pleɪ",
            "pos": "动词短语",
            "en": "The class puts on a play next week.",
            "cn": "我们班下周要演出戏剧。"
          },
          {
            "w": "model plane",
            "zh": "飞机模型",
            "ipa": "ˈmɒdl pleɪn",
            "pos": "名词短语",
            "en": "He made a nice model plane.",
            "cn": "他做了一个漂亮的飞机模型。"
          },
          {
            "w": "Great!",
            "zh": "太棒了!",
            "ipa": "ɡreɪt",
            "pos": "感叹词",
            "en": "Great! You did a good job.",
            "cn": "太棒了！你做得很好。"
          }
        ]
      },
      {
        "no": 3,
        "title": "Unit 3 What's great about jobs?",
        "cn": "工作有什么了不起的地方？",
        "words": [
          {
            "w": "firefighter",
            "zh": "消防员",
            "ipa": "ˈfaɪəfaɪtə(r)",
            "pos": "名词",
            "syl": "fire·fight·er",
            "en": "The firefighter saved the cat yesterday.",
            "cn": "消防员昨天救了那只猫。"
          },
          {
            "w": "police officer",
            "zh": "警察",
            "ipa": "pəˈliːs ˈɒfɪsə(r)",
            "pos": "名词",
            "en": "The police officer helps people every day.",
            "cn": "警察每天为人们服务。"
          },
          {
            "w": "farmer",
            "zh": "农夫; 农民",
            "ipa": "ˈfɑːmə(r)",
            "pos": "名词",
            "syl": "far·mer",
            "en": "The farmer grows rice and vegetables.",
            "cn": "农民种水稻和蔬菜。"
          },
          {
            "w": "teacher",
            "zh": "老师",
            "ipa": "ˈtiːtʃə(r)",
            "pos": "名词",
            "syl": "teach·er",
            "en": "Our teacher knows many interesting stories.",
            "cn": "我们老师知道许多有趣的故事。"
          },
          {
            "w": "doctor",
            "zh": "医生",
            "ipa": "ˈdɒktə(r)",
            "pos": "名词",
            "syl": "doc·tor",
            "en": "The doctor works in the hospital.",
            "cn": "医生在医院工作。"
          },
          {
            "w": "bus driver",
            "zh": "公交车司机",
            "ipa": "ˈbʌs ˌdraɪvə(r)",
            "pos": "名词短语",
            "en": "The bus driver drives very carefully.",
            "cn": "公交车司机开车很小心。"
          },
          {
            "w": "fire",
            "zh": "火",
            "ipa": "ˈfaɪə(r)",
            "pos": "名词",
            "en": "Don't play with fire, kids.",
            "cn": "孩子们，别玩火。"
          },
          {
            "w": "sick",
            "zh": "生病的",
            "ipa": "sɪk",
            "pos": "形容词",
            "en": "My brother is sick today.",
            "cn": "我弟弟今天生病了。"
          },
          {
            "w": "soup",
            "zh": "汤",
            "ipa": "suːp",
            "pos": "名词",
            "en": "Mom made some hot soup tonight.",
            "cn": "妈妈今晚做了热汤。"
          },
          {
            "w": "Mrs",
            "zh": "夫人; 太太",
            "ipa": "ˈmɪsɪz",
            "pos": "名词",
            "en": "Mrs Li teaches us English.",
            "cn": "李老师教我们英语。"
          },
          {
            "w": "job",
            "zh": "工作; 职业",
            "ipa": "dʒɒb",
            "pos": "名词",
            "en": "What job does your father do?",
            "cn": "你爸爸做什么工作？"
          },
          {
            "w": "people",
            "zh": "人; 人们",
            "ipa": "ˈpiːpl",
            "pos": "名词",
            "syl": "peo·ple",
            "en": "Many people live in this city.",
            "cn": "许多人住在这座城市。"
          },
          {
            "w": "know",
            "zh": "知道",
            "ipa": "nəʊ",
            "pos": "动词",
            "en": "I know the answer already.",
            "cn": "我已经知道答案了。"
          },
          {
            "w": "dentist",
            "zh": "牙医",
            "ipa": "ˈdentɪst",
            "pos": "名词",
            "syl": "den·tist",
            "en": "The dentist looks after my teeth.",
            "cn": "牙医照料我的牙齿。"
          },
          {
            "w": "or",
            "zh": "或; 或者",
            "ipa": "ɔː(r)",
            "pos": "连词",
            "en": "Would you like tea or milk?",
            "cn": "你想喝茶还是牛奶？"
          },
          {
            "w": "sweet",
            "zh": "甜的",
            "ipa": "swiːt",
            "pos": "形容词",
            "en": "This apple is very sweet.",
            "cn": "这个苹果很甜。"
          },
          {
            "w": "check",
            "zh": "检查",
            "ipa": "tʃek",
            "pos": "动词",
            "en": "The doctor checks my heart and lungs.",
            "cn": "医生检查我的心脏和肺。"
          },
          {
            "w": "hospital",
            "zh": "医院",
            "ipa": "ˈhɒspɪtl",
            "pos": "名词",
            "syl": "hos·pi·tal",
            "en": "She is in hospital now.",
            "cn": "她现在住院了。"
          },
          {
            "w": "nurse",
            "zh": "护士",
            "ipa": "nɜːs",
            "pos": "名词",
            "en": "The nurse is kind and helpful.",
            "cn": "护士友善又乐于帮忙。"
          },
          {
            "w": "put out fires",
            "zh": "灭火",
            "ipa": "pʊt aʊt ˈfaɪəz",
            "pos": "动词短语",
            "en": "Firefighters put out fires every day.",
            "cn": "消防员每天灭火。"
          },
          {
            "w": "look after",
            "zh": "照顾; 照料",
            "ipa": "lʊk ˈɑːftə(r)",
            "pos": "动词短语",
            "en": "Please look after my little dog.",
            "cn": "请照看我的小狗。"
          },
          {
            "w": "twice or three times",
            "zh": "两次或三次",
            "ipa": "twaɪs ɔː θriː taɪmz",
            "pos": "副词短语",
            "en": "Brush your teeth twice or three times.",
            "cn": "一天刷两到三次牙。"
          },
          {
            "w": "fill holes in teeth",
            "zh": "补牙",
            "ipa": "fɪl həʊlz ɪn ˈtiːθ",
            "pos": "动词短语",
            "en": "The dentist fills holes in teeth.",
            "cn": "牙医补牙。"
          },
          {
            "w": "pull bad teeth out",
            "zh": "拔蛀牙",
            "ipa": "pʊl bæd ˈtiːθ aʊt",
            "pos": "动词短语",
            "en": "Doctors pull bad teeth out quickly.",
            "cn": "医生很快拔掉蛀牙。"
          }
        ]
      },
      {
        "no": 4,
        "title": "Unit 4 How can we make music?",
        "cn": "我们怎样演奏音乐？",
        "words": [
          {
            "w": "triangle",
            "zh": "三角铁",
            "ipa": "ˈtraɪæŋɡl",
            "pos": "名词",
            "syl": "tri·an·gle",
            "en": "She plays the triangle in the band.",
            "cn": "她在乐队里打三角铁。"
          },
          {
            "w": "violin",
            "zh": "小提琴",
            "ipa": "ˌvaɪəˈlɪn",
            "pos": "名词",
            "syl": "vi·o·lin",
            "en": "My sister plays the violin well.",
            "cn": "我姐姐小提琴拉得很好。"
          },
          {
            "w": "piano",
            "zh": "钢琴",
            "ipa": "piˈænəʊ",
            "pos": "名词",
            "syl": "pi·an·o",
            "en": "He plays the piano every evening.",
            "cn": "他每天晚上弹钢琴。"
          },
          {
            "w": "guitar",
            "zh": "吉他",
            "ipa": "ɡɪˈtɑː(r)",
            "pos": "名词",
            "syl": "gui·tar",
            "en": "Uncle plays the guitar in a band.",
            "cn": "叔叔在乐队里弹吉他。"
          },
          {
            "w": "erhu",
            "zh": "二胡",
            "ipa": "ˌeəˈhuː",
            "pos": "名词",
            "syl": "er·hu",
            "en": "Grandpa likes listening to the erhu.",
            "cn": "爷爷爱听二胡。"
          },
          {
            "w": "flute",
            "zh": "长笛",
            "ipa": "fluːt",
            "pos": "名词",
            "en": "She plays the flute at the concert.",
            "cn": "她在音乐会上吹长笛。"
          },
          {
            "w": "pipa",
            "zh": "琵琶",
            "ipa": "ˈpiːpɑː",
            "pos": "名词",
            "syl": "pi·pa",
            "en": "Wei Fang plays the pipa very well.",
            "cn": "魏芳琵琶弹得很好。"
          },
          {
            "w": "drum",
            "zh": "鼓",
            "ipa": "drʌm",
            "pos": "名词",
            "en": "I play the drum in the school band.",
            "cn": "我在学校乐队打鼓。"
          },
          {
            "w": "woman",
            "zh": "成年女子; 妇女",
            "ipa": "ˈwʊmən",
            "pos": "名词",
            "syl": "wo·man",
            "en": "That woman is our new teacher.",
            "cn": "那位女士是我们的新老师。"
          },
          {
            "w": "concert",
            "zh": "音乐会",
            "ipa": "ˈkɒnsət",
            "pos": "名词",
            "syl": "con·cert",
            "en": "We went to a concert last night.",
            "cn": "我们昨晚去听了一场音乐会。"
          },
          {
            "w": "think",
            "zh": "思考; 想到 (主意)",
            "ipa": "θɪŋk",
            "pos": "动词",
            "en": "I think the music is great.",
            "cn": "我觉得这音乐很棒。"
          },
          {
            "w": "clever",
            "zh": "聪明的",
            "ipa": "ˈklevə(r)",
            "pos": "形容词",
            "syl": "cle·ver",
            "en": "The little dog is very clever.",
            "cn": "这只小狗很聪明。"
          },
          {
            "w": "idea",
            "zh": "想法",
            "ipa": "aɪˈdɪə",
            "pos": "名词",
            "syl": "i·de·a",
            "en": "That is a clever idea.",
            "cn": "那是个聪明的主意。"
          },
          {
            "w": "jar",
            "zh": "广口瓶",
            "ipa": "dʒɑː(r)",
            "pos": "名词",
            "en": "The jar is full of candy.",
            "cn": "罐子里装满了糖。"
          },
          {
            "w": "them",
            "zh": "他们; 她们; 它们",
            "ipa": "ðem",
            "pos": "代词",
            "en": "Give them to me, please.",
            "cn": "请把它们给我。"
          },
          {
            "w": "these",
            "zh": "这些",
            "ipa": "ðiːz",
            "pos": "代词",
            "en": "These flowers are for our teacher.",
            "cn": "这些花是给我们老师的。"
          },
          {
            "w": "bucket",
            "zh": "桶",
            "ipa": "ˈbʌkɪt",
            "pos": "名词",
            "syl": "buck·et",
            "en": "The bucket is heavy to carry.",
            "cn": "这个桶很重，不好搬。"
          },
          {
            "w": "pot",
            "zh": "锅",
            "ipa": "pɒt",
            "pos": "名词",
            "en": "There is a pot on the stove.",
            "cn": "炉子上有一个锅。"
          },
          {
            "w": "hit",
            "zh": "打; 击",
            "ipa": "hɪt",
            "pos": "动词",
            "en": "Don't hit the drum too hard.",
            "cn": "别用力打鼓。"
          },
          {
            "w": "beautiful",
            "zh": "美妙的; 漂亮的",
            "ipa": "ˈbjuːtɪfl",
            "pos": "形容词",
            "syl": "beau·ti·ful",
            "en": "The music is very beautiful.",
            "cn": "音乐非常美妙。"
          },
          {
            "w": "clap",
            "zh": "鼓掌",
            "ipa": "klæp",
            "pos": "动词",
            "en": "Clap your hands and sing together.",
            "cn": "拍手一起唱。"
          },
          {
            "w": "musical instrument",
            "zh": "乐器",
            "ipa": "ˈmjuːzɪkl ˈɪnstrəmənt",
            "pos": "名词短语",
            "en": "The piano is a musical instrument.",
            "cn": "钢琴是一种乐器。"
          }
        ]
      },
      {
        "no": 5,
        "title": "Unit 5 How do we make art?",
        "cn": "我们怎样创作艺术？",
        "words": [
          {
            "w": "paper-cut",
            "zh": "剪纸",
            "ipa": "ˈpeɪpə kʌt",
            "pos": "名词",
            "en": "We learn paper-cut in Art class.",
            "cn": "我们在美术课上学剪纸。"
          },
          {
            "w": "painting",
            "zh": "绘画; 画作",
            "ipa": "ˈpeɪntɪŋ",
            "pos": "名词",
            "syl": "paint·ing",
            "en": "The painting is on the wall.",
            "cn": "这幅画在墙上。"
          },
          {
            "w": "circle",
            "zh": "圆形",
            "ipa": "ˈsɜːkl",
            "pos": "名词",
            "syl": "cir·cle",
            "en": "Draw a big circle on the paper.",
            "cn": "在纸上画一个大圆。"
          },
          {
            "w": "triangle",
            "zh": "三角形",
            "ipa": "ˈtraɪæŋɡl",
            "pos": "名词",
            "syl": "tri·an·gle",
            "en": "A triangle has three sides.",
            "cn": "三角形有三条边。"
          },
          {
            "w": "square",
            "zh": "正方形; 正方形的",
            "ipa": "skweə(r)",
            "pos": "名词/形容词",
            "en": "The window is a small square.",
            "cn": "窗户是一个小正方形。"
          },
          {
            "w": "star",
            "zh": "星星; 星形物",
            "ipa": "stɑː(r)",
            "pos": "名词",
            "en": "I see a star in the sky.",
            "cn": "我看到天上一颗星星。"
          },
          {
            "w": "rectangle",
            "zh": "矩形; 长方形",
            "ipa": "ˈrektæŋɡl",
            "pos": "名词",
            "syl": "rec·tan·gle",
            "en": "The door is a rectangle.",
            "cn": "门是长方形。"
          },
          {
            "w": "clock",
            "zh": "钟",
            "ipa": "klɒk",
            "pos": "名词",
            "en": "There is a clock on the wall.",
            "cn": "墙上有一个钟。"
          },
          {
            "w": "shape",
            "zh": "形状",
            "ipa": "ʃeɪp",
            "pos": "名词",
            "en": "What shape is this picture?",
            "cn": "这幅画是什么形状？"
          },
          {
            "w": "side",
            "zh": "边",
            "ipa": "saɪd",
            "pos": "名词",
            "en": "The square has four equal sides.",
            "cn": "正方形有四条相等的边。"
          },
          {
            "w": "corner",
            "zh": "角",
            "ipa": "ˈkɔːnə(r)",
            "pos": "名词",
            "syl": "cor·ner",
            "en": "The cat sleeps in the corner.",
            "cn": "猫在角落里睡觉。"
          },
          {
            "w": "ask",
            "zh": "问",
            "ipa": "ɑːsk",
            "pos": "动词",
            "en": "May I ask you a question?",
            "cn": "我可以问你一个问题吗？"
          },
          {
            "w": "tiger",
            "zh": "老虎",
            "ipa": "ˈtaɪɡə(r)",
            "pos": "名词",
            "syl": "ti·ger",
            "en": "We saw a tiger at the zoo.",
            "cn": "我们在动物园看到一只老虎。"
          },
          {
            "w": "say",
            "zh": "说",
            "ipa": "seɪ",
            "pos": "动词",
            "en": "Can you say it in English?",
            "cn": "你能用英语说它吗？"
          }
        ]
      },
      {
        "no": 6,
        "title": "Unit 6 How do we measure time?",
        "cn": "我们怎样计量时间？",
        "words": [
          {
            "w": "day",
            "zh": "天; 白昼; 白天",
            "ipa": "deɪ",
            "pos": "名词",
            "en": "It is a sunny day today.",
            "cn": "今天是个晴天。"
          },
          {
            "w": "night",
            "zh": "夜晚; 晚上",
            "ipa": "naɪt",
            "pos": "名词",
            "en": "The stars come out at night.",
            "cn": "晚上星星出来了。"
          },
          {
            "w": "hour",
            "zh": "小时",
            "ipa": "ˈaʊə(r)",
            "pos": "名词",
            "en": "There are sixty minutes in an hour.",
            "cn": "一小时有六十分钟。"
          },
          {
            "w": "minute",
            "zh": "分钟",
            "ipa": "ˈmɪnɪt",
            "pos": "名词",
            "syl": "min·ute",
            "en": "Please wait for a minute.",
            "cn": "请等一分钟。"
          },
          {
            "w": "second",
            "zh": "秒",
            "ipa": "ˈsekənd",
            "pos": "名词",
            "syl": "sec·ond",
            "en": "One minute has sixty seconds.",
            "cn": "一分钟有六十秒。"
          },
          {
            "w": "month",
            "zh": "月; 月份",
            "ipa": "mʌnθ",
            "pos": "名词",
            "en": "There are twelve months in a year.",
            "cn": "一年有十二个月。"
          },
          {
            "w": "year",
            "zh": "年",
            "ipa": "jɪə(r)",
            "pos": "名词",
            "en": "This year I am ten years old.",
            "cn": "今年我十岁了。"
          },
          {
            "w": "measure",
            "zh": "测量",
            "ipa": "ˈmeʒə(r)",
            "pos": "动词",
            "syl": "mea·sure",
            "en": "Let's measure the length of the desk.",
            "cn": "我们量量桌子的长度。"
          },
          {
            "w": "question",
            "zh": "问题",
            "ipa": "ˈkwestʃən",
            "pos": "名词",
            "syl": "ques·tion",
            "en": "He answered the question quickly.",
            "cn": "他很快回答了问题。"
          },
          {
            "w": "around",
            "zh": "围绕; 环绕",
            "ipa": "əˈraʊnd",
            "pos": "介词",
            "syl": "a·round",
            "en": "The earth moves around the sun.",
            "cn": "地球围绕太阳转。"
          },
          {
            "w": "exercise",
            "zh": "运动; 锻炼",
            "ipa": "ˈeksəsaɪz",
            "pos": "名词",
            "syl": "ex·er·cise",
            "en": "Morning exercise is good for us.",
            "cn": "早操对我们有好处。"
          },
          {
            "w": "get ready",
            "zh": "准备好",
            "ipa": "ɡet ˈredi",
            "pos": "动词短语",
            "en": "Get ready for the PE lesson.",
            "cn": "为体育课做好准备。"
          },
          {
            "w": "at the same time",
            "zh": "同时",
            "ipa": "æt ðə seɪm taɪm",
            "pos": "介词短语",
            "en": "We finish at the same time.",
            "cn": "我们同时完成。"
          },
          {
            "w": "What time is it?",
            "zh": "几点了?",
            "ipa": "wɒt taɪm ɪz ɪt",
            "pos": "疑问句",
            "en": "What time is it? It's eight.",
            "cn": "几点了？八点了。"
          }
        ]
      },
      {
        "no": 7,
        "title": "Unit 7 How do things change?",
        "cn": "事物是怎样变化的？",
        "words": [
          {
            "w": "liquid",
            "zh": "液体",
            "ipa": "ˈlɪkwɪd",
            "pos": "名词",
            "syl": "li·quid",
            "en": "Water is a clear liquid.",
            "cn": "水是透明的液体。"
          },
          {
            "w": "solid",
            "zh": "固体",
            "ipa": "ˈsɒlɪd",
            "pos": "名词",
            "syl": "sol·id",
            "en": "Ice is a hard solid.",
            "cn": "冰是坚硬的固体。"
          },
          {
            "w": "gas",
            "zh": "气体",
            "ipa": "ɡæs",
            "pos": "名词",
            "en": "Steam is a kind of gas.",
            "cn": "水蒸气是一种气体。"
          },
          {
            "w": "sugar",
            "zh": "食糖",
            "ipa": "ˈʃʊɡə(r)",
            "pos": "名词",
            "syl": "su·gar",
            "en": "Would you like some sugar in tea?",
            "cn": "你喝茶想加糖吗？"
          },
          {
            "w": "salt",
            "zh": "盐; 食盐",
            "ipa": "sɔːlt",
            "pos": "名词",
            "en": "Please add a little salt.",
            "cn": "请加点盐。"
          },
          {
            "w": "cream",
            "zh": "奶油",
            "ipa": "kriːm",
            "pos": "名词",
            "en": "She puts cream in her coffee.",
            "cn": "她在咖啡里加奶油。"
          },
          {
            "w": "melt",
            "zh": "(使) 熔化; 融化",
            "ipa": "melt",
            "pos": "动词",
            "en": "Ice melts in the hot sun.",
            "cn": "冰在烈日下融化。"
          },
          {
            "w": "steam",
            "zh": "水蒸气",
            "ipa": "stiːm",
            "pos": "名词",
            "en": "We see steam above the pot.",
            "cn": "我们看到锅上方有水蒸气。"
          },
          {
            "w": "heat",
            "zh": "加热",
            "ipa": "hiːt",
            "pos": "动词",
            "en": "Don't heat the water too much.",
            "cn": "别把水加热太久。"
          },
          {
            "w": "hungry",
            "zh": "感到饿的",
            "ipa": "ˈhʌŋɡri",
            "pos": "形容词",
            "syl": "hun·gry",
            "en": "I am hungry after school.",
            "cn": "放学后我饿了。"
          },
          {
            "w": "party",
            "zh": "聚会; 派对",
            "ipa": "ˈpɑːti",
            "pos": "名词",
            "syl": "par·ty",
            "en": "We had a birthday party yesterday.",
            "cn": "我们昨天办了个生日聚会。"
          },
          {
            "w": "ice cream",
            "zh": "冰淇淋",
            "ipa": "ˌaɪs ˈkriːm",
            "pos": "名词",
            "en": "Ice cream melts quickly in summer.",
            "cn": "夏天冰淇淋化得快。"
          },
          {
            "w": "freezer",
            "zh": "冰柜",
            "ipa": "ˈfriːzə(r)",
            "pos": "名词",
            "syl": "free·zer",
            "en": "The fish is in the freezer.",
            "cn": "鱼在冰柜里。"
          },
          {
            "w": "door",
            "zh": "门",
            "ipa": "dɔː(r)",
            "pos": "名词",
            "en": "Please close the door quietly.",
            "cn": "请轻轻关门。"
          },
          {
            "w": "open",
            "zh": "开着的; 敞开的",
            "ipa": "ˈəʊpən",
            "pos": "形容词",
            "syl": "o·pen",
            "en": "The window is open today.",
            "cn": "今天窗户是开着的。"
          },
          {
            "w": "plastic",
            "zh": "塑料的",
            "ipa": "ˈplæstɪk",
            "pos": "形容词",
            "syl": "plas·tic",
            "en": "Many bottles are made of plastic.",
            "cn": "许多瓶子是塑料做的。"
          },
          {
            "w": "mix",
            "zh": "(使) 混合",
            "ipa": "mɪks",
            "pos": "动词",
            "en": "Mix the eggs and sugar well.",
            "cn": "把鸡蛋和糖混合均匀。"
          },
          {
            "w": "put",
            "zh": "放",
            "ipa": "pʊt",
            "pos": "动词",
            "en": "Put the cake in the fridge.",
            "cn": "把蛋糕放进冰箱。"
          },
          {
            "w": "mixture",
            "zh": "混合物",
            "ipa": "ˈmɪkstʃə(r)",
            "pos": "名词",
            "syl": "mix·ture",
            "en": "This mixture tastes very sweet.",
            "cn": "这个混合物尝起来很甜。"
          },
          {
            "w": "chocolate",
            "zh": "巧克力",
            "ipa": "ˈtʃɒklət",
            "pos": "名词",
            "syl": "cho·co·late",
            "en": "She made a chocolate cake.",
            "cn": "她做了一个巧克力蛋糕。"
          },
          {
            "w": "shake",
            "zh": "摇动",
            "ipa": "ʃeɪk",
            "pos": "动词",
            "en": "Shake the bottle before you drink.",
            "cn": "喝之前摇一摇瓶子。"
          },
          {
            "w": "freeze",
            "zh": "结冰; 冻住",
            "ipa": "friːz",
            "pos": "动词",
            "en": "Water freezes at zero degrees.",
            "cn": "水在零度结冰。"
          },
          {
            "w": "Sure!",
            "zh": "当然!",
            "ipa": "ʃʊə(r)",
            "pos": "感叹词",
            "en": "Sure! I can help you.",
            "cn": "当然！我能帮你。"
          },
          {
            "w": "Don't worry!",
            "zh": "别担心!",
            "ipa": "dəʊnt ˈwʌri",
            "pos": "日常用语",
            "en": "Don't worry! We have time.",
            "cn": "别担心！我们有时间。"
          },
          {
            "w": "Done!",
            "zh": "做好了!",
            "ipa": "dʌn",
            "pos": "感叹词",
            "en": "Done! The puzzle is finished.",
            "cn": "做好了！拼图完成了。"
          }
        ]
      },
      {
        "no": 8,
        "title": "Unit 8 How do people get along with each other?",
        "cn": "人们怎样相处？",
        "words": [
          {
            "w": "polite",
            "zh": "有礼貌的",
            "ipa": "pəˈlaɪt",
            "pos": "形容词",
            "syl": "po·lite",
            "en": "The boy is polite to everyone.",
            "cn": "这个男孩对大家都很有礼貌。"
          },
          {
            "w": "take turns",
            "zh": "轮流",
            "ipa": "teɪk tɜːnz",
            "pos": "动词短语",
            "en": "Let's take turns to read the text.",
            "cn": "我们轮流读课文吧。"
          },
          {
            "w": "knock",
            "zh": "敲击",
            "ipa": "nɒk",
            "pos": "动词",
            "en": "Please knock at the door first.",
            "cn": "请先敲门。"
          },
          {
            "w": "ox",
            "zh": "公牛",
            "ipa": "ɒks",
            "pos": "名词",
            "en": "The ox works hard in the field.",
            "cn": "牛在田里勤劳地干活。"
          },
          {
            "w": "until",
            "zh": "直到……为止",
            "ipa": "ʌnˈtɪl",
            "pos": "介词",
            "syl": "un·til",
            "en": "I waited until my mother came home.",
            "cn": "我一直等到妈妈回家。"
          },
          {
            "w": "someone",
            "zh": "某人",
            "ipa": "ˈsʌmwʌn",
            "pos": "代词",
            "syl": "some·one",
            "en": "Someone is knocking at the door.",
            "cn": "有人在敲门。"
          },
          {
            "w": "invite",
            "zh": "邀请",
            "ipa": "ɪnˈvaɪt",
            "pos": "动词",
            "syl": "in·vite",
            "en": "Let's invite her to the party.",
            "cn": "我们邀请她去聚会吧。"
          },
          {
            "w": "behind",
            "zh": "在……之后",
            "ipa": "bɪˈhaɪnd",
            "pos": "介词",
            "syl": "be·hind",
            "en": "The ball is behind the door.",
            "cn": "球在门后面。"
          },
          {
            "w": "maybe",
            "zh": "(不确定) 大概, 可能",
            "ipa": "ˈmeɪbi",
            "pos": "副词",
            "syl": "ma·ybe",
            "en": "Maybe he is late again.",
            "cn": "也许他又迟到了。"
          },
          {
            "w": "cry",
            "zh": "哭泣",
            "ipa": "kraɪ",
            "pos": "动词",
            "en": "The baby is not crying now.",
            "cn": "宝宝现在没哭。"
          },
          {
            "w": "kind",
            "zh": "友善的",
            "ipa": "kaɪnd",
            "pos": "形容词",
            "en": "Our teacher is kind to us.",
            "cn": "我们老师对我们很友善。"
          },
          {
            "w": "honey",
            "zh": "蜂蜜",
            "ipa": "ˈhʌni",
            "pos": "名词",
            "syl": "hon·ey",
            "en": "Bees make honey from flowers.",
            "cn": "蜜蜂用花酿蜂蜜。"
          },
          {
            "w": "joke",
            "zh": "笑话; 玩笑",
            "ipa": "dʒəʊk",
            "pos": "名词",
            "en": "He tells us a funny joke.",
            "cn": "他给我们讲了一个有趣的笑话。"
          },
          {
            "w": "whatever",
            "zh": "无论什么",
            "ipa": "wɒtˈevə(r)",
            "pos": "代词",
            "syl": "what·ev·er",
            "en": "You may choose whatever you like.",
            "cn": "你可以选任何你喜欢的。"
          },
          {
            "w": "another",
            "zh": "另一个",
            "ipa": "əˈnʌðə(r)",
            "pos": "限定词",
            "syl": "a·no·ther",
            "en": "Would you like another cake?",
            "cn": "再来一块蛋糕好吗？"
          },
          {
            "w": "helpful",
            "zh": "愿意帮忙的",
            "ipa": "ˈhelpfl",
            "pos": "形容词",
            "syl": "help·ful",
            "en": "She is always helpful at home.",
            "cn": "她在家里总是乐于帮忙。"
          },
          {
            "w": "way",
            "zh": "方法; 方式",
            "ipa": "weɪ",
            "pos": "名词",
            "en": "This is a good way to learn.",
            "cn": "这是学习的好方法。"
          },
          {
            "w": "May I come in?",
            "zh": "我可以进来吗?",
            "ipa": "meɪ aɪ kʌm ɪn",
            "pos": "日常用语",
            "en": "May I come in? Yes, please.",
            "cn": "我可以进来吗？请进。"
          }
        ]
      }
    ]
  },
  {
    "id": "hj-sz-5a",
    "grade": 5,
    "term": "上",
    "publisher": "沪教版（深圳）",
    "group": "学校教材",
    "name": "沪教版（深圳）五年级上册",
    "note": "依据2026年审定沪教版（深圳用）五年级上册新教材（Unit 1-8，无Module结构）整理，正文词表124词，与公开默写表『8单元124词』口径一致；另有专有名词39词，单词表网站列于Unit 8之下、另一来源称其为独立附录，本文件暂置于Unit 8末尾。单元标题取自学科网/21cnjy/教学计划等新教材配套资源，与词表主题一致；两个单词表网站页面描述中残留旧版单元标题（如My future、grandparents、at the beach），判定为网站标注错误，未采用。zh按来源原文；ipa为英式带重音，专有名词音标为尽力标注（来源未提供）；jiaozi等音标注音存在不确定性。例句自拟（五年级水平，5-10词）。syl仅对三个及以上音节的单词给出。按公开教辅整理，和课本有出入以课本为准。",
    "units": [
      {
        "no": 1,
        "title": "What do we do at the weekend?",
        "cn": "周末我们做什么？",
        "words": [
          {
            "w": "go jogging",
            "zh": "去慢跑",
            "ipa": "ˌɡəʊ ˈdʒɒɡɪŋ",
            "pos": "短语",
            "en": "I go jogging with dad every morning.",
            "cn": "我和爸爸每天早上去慢跑。"
          },
          {
            "w": "go fishing",
            "zh": "去钓鱼",
            "ipa": "ˌɡəʊ ˈfɪʃɪŋ",
            "pos": "短语",
            "en": "My grandpa likes to go fishing.",
            "cn": "我爷爷喜欢去钓鱼。"
          },
          {
            "w": "do chores",
            "zh": "做家务",
            "ipa": "duː ˈtʃɔːz",
            "pos": "短语",
            "en": "I do chores at home on Sundays.",
            "cn": "我星期天在家做家务。"
          },
          {
            "w": "watch TV",
            "zh": "看电视",
            "ipa": "wɒtʃ ˌtiː ˈviː",
            "pos": "短语",
            "en": "We watch TV after dinner.",
            "cn": "我们晚饭后看电视。"
          },
          {
            "w": "play with friends",
            "zh": "和朋友一起玩",
            "ipa": "pleɪ wɪð frendz",
            "pos": "短语",
            "en": "I play with friends in the park.",
            "cn": "我和朋友在公园里玩。"
          },
          {
            "w": "have a picnic",
            "zh": "野餐",
            "ipa": "hæv ə ˈpɪknɪk",
            "pos": "短语",
            "en": "Let's have a picnic by the lake.",
            "cn": "我们在湖边野餐吧。"
          },
          {
            "w": "busy",
            "zh": "忙碌的",
            "ipa": "ˈbɪzi",
            "pos": "形容词",
            "en": "Mum is busy at work today.",
            "cn": "妈妈今天工作很忙。"
          },
          {
            "w": "weekend",
            "zh": "周末",
            "ipa": "ˌwiːk ˈend",
            "pos": "名词",
            "en": "We visit grandma at the weekend.",
            "cn": "我们周末去看奶奶。"
          },
          {
            "w": "plan",
            "zh": "计划",
            "ipa": "plæn",
            "pos": "动词",
            "en": "I plan my weekend with my family.",
            "cn": "我和家人计划周末安排。"
          },
          {
            "w": "early",
            "zh": "早的",
            "ipa": "ˈɜːli",
            "pos": "形容词",
            "en": "I get up early every day.",
            "cn": "我每天很早起床。"
          },
          {
            "w": "catch",
            "zh": "抓住",
            "ipa": "kætʃ",
            "pos": "动词",
            "en": "The cat can catch a mouse.",
            "cn": "猫能抓住老鼠。"
          },
          {
            "w": "any",
            "zh": "任何",
            "ipa": "ˈeni",
            "pos": "限定词",
            "en": "Do you have any books?",
            "cn": "你有书吗？"
          },
          {
            "w": "robot",
            "zh": "机器人",
            "ipa": "ˈrəʊbɒt",
            "pos": "名词",
            "en": "The robot can clean my room.",
            "cn": "这个机器人会打扫我的房间。"
          },
          {
            "w": "sock",
            "zh": "袜子",
            "ipa": "sɒk",
            "pos": "名词",
            "en": "Where is my other sock?",
            "cn": "我的另一只袜子在哪里？"
          },
          {
            "w": "sweep",
            "zh": "打扫；清扫",
            "ipa": "swiːp",
            "pos": "动词",
            "en": "I sweep the floor after school.",
            "cn": "我放学后扫地。"
          },
          {
            "w": "warm up",
            "zh": "热身",
            "ipa": "wɔːm ˈʌp",
            "pos": "短语",
            "en": "Let's warm up before we run.",
            "cn": "跑步前我们先热身。"
          },
          {
            "w": "more than",
            "zh": "超过；比……更……",
            "ipa": "mɔː ðæn",
            "pos": "短语",
            "en": "I have more than twenty books.",
            "cn": "我有二十多本书。"
          }
        ]
      },
      {
        "no": 2,
        "title": "How do we stay healthy?",
        "cn": "我们怎样保持健康？",
        "words": [
          {
            "w": "do exercise",
            "zh": "做运动",
            "ipa": "duː ˈeksəsaɪz",
            "pos": "短语",
            "en": "I do exercise every morning.",
            "cn": "我每天早上做运动。"
          },
          {
            "w": "eat healthy food",
            "zh": "吃健康的食物",
            "ipa": "iːt ˈhelθi fuːd",
            "pos": "短语",
            "en": "We should eat healthy food every day.",
            "cn": "我们应该每天吃健康的食物。"
          },
          {
            "w": "drink a lot of water",
            "zh": "多喝水",
            "ipa": "drɪŋk ə lɒt əv ˈwɔːtə",
            "pos": "短语",
            "en": "Drink a lot of water in summer.",
            "cn": "夏天要多喝水。"
          },
          {
            "w": "get enough sleep",
            "zh": "保证充足的睡眠",
            "ipa": "ɡet ɪˈnʌf sliːp",
            "pos": "短语",
            "en": "Children need to get enough sleep.",
            "cn": "孩子们需要充足的睡眠。"
          },
          {
            "w": "strong",
            "zh": "强壮的",
            "ipa": "strɒŋ",
            "pos": "形容词",
            "en": "Running makes my legs strong.",
            "cn": "跑步让我的腿变得强壮。"
          },
          {
            "w": "poster",
            "zh": "海报",
            "ipa": "ˈpəʊstə",
            "pos": "名词",
            "en": "I made a poster for our class.",
            "cn": "我为我们班做了一张海报。"
          },
          {
            "w": "about",
            "zh": "关于",
            "ipa": "əˈbaʊt",
            "pos": "介词",
            "en": "We talked about healthy habits.",
            "cn": "我们谈论了健康的习惯。"
          },
          {
            "w": "habit",
            "zh": "习惯",
            "ipa": "ˈhæbɪt",
            "pos": "名词",
            "en": "Brushing teeth is a good habit.",
            "cn": "刷牙是个好习惯。"
          },
          {
            "w": "junk food",
            "zh": "垃圾食品",
            "ipa": "ˈdʒʌŋk fuːd",
            "pos": "名词",
            "en": "Junk food is not good for you.",
            "cn": "垃圾食品对你没好处。"
          },
          {
            "w": "must",
            "zh": "必须",
            "ipa": "mʌst",
            "pos": "情态动词",
            "en": "I must go to bed early.",
            "cn": "我必须早点睡觉。"
          },
          {
            "w": "less",
            "zh": "更少的",
            "ipa": "les",
            "pos": "形容词",
            "en": "Try to eat less sugar.",
            "cn": "尽量少吃糖。"
          },
          {
            "w": "hard",
            "zh": "难的",
            "ipa": "hɑːd",
            "pos": "形容词",
            "en": "This question is very hard.",
            "cn": "这个问题很难。"
          },
          {
            "w": "try",
            "zh": "尝试",
            "ipa": "traɪ",
            "pos": "动词",
            "en": "Please try to eat more vegetables.",
            "cn": "请尽量多吃蔬菜。"
          },
          {
            "w": "lie",
            "zh": "躺",
            "ipa": "laɪ",
            "pos": "动词",
            "en": "Don't lie in bed too long.",
            "cn": "不要在床上躺太久。"
          },
          {
            "w": "stay",
            "zh": "保持；待；暂住",
            "ipa": "steɪ",
            "pos": "动词",
            "en": "We should stay healthy every day.",
            "cn": "我们应该每天保持健康。"
          },
          {
            "w": "ill",
            "zh": "生病的",
            "ipa": "ɪl",
            "pos": "形容词",
            "en": "He is ill and stays at home.",
            "cn": "他生病了，待在家里。"
          },
          {
            "w": "a glass of",
            "zh": "一杯",
            "ipa": "ə ɡlɑːs əv",
            "pos": "短语",
            "en": "I drink a glass of milk every day.",
            "cn": "我每天喝一杯牛奶。"
          },
          {
            "w": "Me too.",
            "zh": "我也是。",
            "ipa": "miː tuː",
            "pos": "口语",
            "en": "—I like apples. —Me too!",
            "cn": "——我喜欢苹果。——我也是！"
          }
        ]
      },
      {
        "no": 3,
        "title": "What do you know about different countries?",
        "cn": "关于不同的国家，你知道些什么？",
        "words": [
          {
            "w": "north",
            "zh": "北方",
            "ipa": "nɔːθ",
            "pos": "名词",
            "en": "Beijing is in the north of China.",
            "cn": "在中国北方有北京。"
          },
          {
            "w": "south",
            "zh": "南方",
            "ipa": "saʊθ",
            "pos": "名词",
            "en": "Hainan is in the south of China.",
            "cn": "海南在中国的南方。"
          },
          {
            "w": "east",
            "zh": "东方",
            "ipa": "iːst",
            "pos": "名词",
            "en": "The sun rises in the east.",
            "cn": "太阳从东方升起。"
          },
          {
            "w": "west",
            "zh": "西方",
            "ipa": "west",
            "pos": "名词",
            "en": "The sun sets in the west.",
            "cn": "太阳在西方落下。"
          },
          {
            "w": "capital",
            "zh": "首都",
            "ipa": "ˈkæpɪtl",
            "pos": "名词",
            "syl": "cap-i-tal",
            "en": "Beijing is the capital of China.",
            "cn": "北京是中国的首都。"
          },
          {
            "w": "museum",
            "zh": "博物馆",
            "ipa": "mjuˈziːəm",
            "pos": "名词",
            "syl": "mu-se-um",
            "en": "We visited a science museum yesterday.",
            "cn": "我们昨天参观了一家科学博物馆。"
          },
          {
            "w": "palace",
            "zh": "王宫；宫殿",
            "ipa": "ˈpæləs",
            "pos": "名词",
            "en": "The old palace is in the city center.",
            "cn": "古老的宫殿在市中心。"
          },
          {
            "w": "tourist",
            "zh": "游客",
            "ipa": "ˈtʊərɪst",
            "pos": "名词",
            "en": "A tourist takes photos in the street.",
            "cn": "一名游客在街上拍照。"
          },
          {
            "w": "visit",
            "zh": "参观；拜访",
            "ipa": "ˈvɪzɪt",
            "pos": "动词",
            "en": "We will visit the Great Wall.",
            "cn": "我们将去参观长城。"
          },
          {
            "w": "northwest",
            "zh": "西北",
            "ipa": "ˌnɔːθˈwest",
            "pos": "名词",
            "en": "Xi'an is in the northwest of China.",
            "cn": "西安在中国的西北。"
          },
          {
            "w": "across",
            "zh": "穿过",
            "ipa": "əˈkrɒs",
            "pos": "介词",
            "en": "The school is across from the bank.",
            "cn": "学校在银行对面。"
          },
          {
            "w": "fish and chips",
            "zh": "炸鱼薯条",
            "ipa": "ˈfɪʃ ənd ˈtʃɪps",
            "pos": "短语",
            "en": "Fish and chips is a British food.",
            "cn": "炸鱼薯条是一种英国食物。"
          },
          {
            "w": "popular",
            "zh": "流行的；受欢迎的",
            "ipa": "ˈpɒpjələ",
            "pos": "形容词",
            "syl": "pop-u-lar",
            "en": "This song is very popular.",
            "cn": "这首歌非常受欢迎。"
          },
          {
            "w": "wine",
            "zh": "葡萄酒",
            "ipa": "waɪn",
            "pos": "名词",
            "en": "Some people like wine with dinner.",
            "cn": "有些人晚餐时喜欢喝葡萄酒。"
          },
          {
            "w": "on foot",
            "zh": "步行",
            "ipa": "ˌɒn ˈfʊt",
            "pos": "短语",
            "en": "I go to school on foot.",
            "cn": "我步行去上学。"
          }
        ]
      },
      {
        "no": 4,
        "title": "What's interesting about holidays?",
        "cn": "假期有什么有趣的事？",
        "words": [
          {
            "w": "mountain",
            "zh": "山",
            "ipa": "ˈmaʊntɪn",
            "pos": "名词",
            "en": "We climbed the mountain last Sunday.",
            "cn": "我们上周日爬了山。"
          },
          {
            "w": "cave",
            "zh": "洞穴",
            "ipa": "keɪv",
            "pos": "名词",
            "en": "Many animals live in a cave.",
            "cn": "许多动物住在洞穴里。"
          },
          {
            "w": "waterfall",
            "zh": "瀑布",
            "ipa": "ˈwɔːtəfɔːl",
            "pos": "名词",
            "syl": "wa-ter-fall",
            "en": "The waterfall is very beautiful.",
            "cn": "这个瀑布非常美丽。"
          },
          {
            "w": "hotel",
            "zh": "酒店",
            "ipa": "həʊˈtel",
            "pos": "名词",
            "en": "We stayed in a small hotel.",
            "cn": "我们住在一家小酒店里。"
          },
          {
            "w": "holiday",
            "zh": "假期",
            "ipa": "ˈhɒlədeɪ",
            "pos": "名词",
            "syl": "hol-i-day",
            "en": "We have a long holiday in October.",
            "cn": "十月我们有一个长假。"
          },
          {
            "w": "will",
            "zh": "将；将要",
            "ipa": "wɪl",
            "pos": "助动词",
            "en": "I will visit my grandma tomorrow.",
            "cn": "我明天将去看奶奶。"
          },
          {
            "w": "soon",
            "zh": "很快；马上",
            "ipa": "suːn",
            "pos": "副词",
            "en": "Summer holiday will come soon.",
            "cn": "暑假很快就要来了。"
          },
          {
            "w": "shall",
            "zh": "（表示将来的可能性）将",
            "ipa": "ʃæl",
            "pos": "情态动词",
            "en": "Shall we go to the park?",
            "cn": "我们去公园好吗？"
          },
          {
            "w": "high-speed train",
            "zh": "高铁",
            "ipa": "ˌhaɪ spiːd ˈtreɪn",
            "pos": "名词",
            "en": "We took a high-speed train to Beijing.",
            "cn": "我们坐高铁去了北京。"
          },
          {
            "w": "explore",
            "zh": "探索",
            "ipa": "ɪkˈsplɔː",
            "pos": "动词",
            "en": "Children like to explore the forest.",
            "cn": "孩子们喜欢探索森林。"
          },
          {
            "w": "pagoda",
            "zh": "塔",
            "ipa": "pəˈɡəʊdə",
            "pos": "名词",
            "syl": "pag-o-da",
            "en": "There is an old pagoda on the hill.",
            "cn": "山上有一座古塔。"
          },
          {
            "w": "cave house",
            "zh": "窑洞",
            "ipa": "keɪv haʊs",
            "pos": "名词",
            "en": "A cave house keeps warm in winter.",
            "cn": "窑洞冬天很暖和。"
          },
          {
            "w": "famous",
            "zh": "著名的",
            "ipa": "ˈfeɪməs",
            "pos": "形容词",
            "en": "Xi'an is famous for its food.",
            "cn": "西安以其食物闻名。"
          },
          {
            "w": "deep-fried cake",
            "zh": "油炸糕",
            "ipa": "ˌdiːp ˈfraɪd ˈkeɪk",
            "pos": "名词",
            "en": "I'd like a deep-fried cake, please.",
            "cn": "我想要一个油炸糕。"
          },
          {
            "w": "wonderful",
            "zh": "令人惊奇的；令人赞叹的",
            "ipa": "ˈwʌndəfl",
            "pos": "形容词",
            "syl": "won-der-ful",
            "en": "The trip to the village was wonderful.",
            "cn": "去那个村庄的旅行棒极了。"
          },
          {
            "w": "view",
            "zh": "景色；风景",
            "ipa": "vjuː",
            "pos": "名词",
            "en": "The view from the hill is great.",
            "cn": "从山上看到的风景很美。"
          },
          {
            "w": "It sounds great.",
            "zh": "听起来很棒。",
            "ipa": "ɪt saʊndz ɡreɪt",
            "pos": "口语",
            "en": "—We can take a trip. —It sounds great.",
            "cn": "——我们可以去旅行。——听起来很棒。"
          },
          {
            "w": "I can't wait to go!",
            "zh": "我等不及要去了！",
            "ipa": "aɪ kɑːnt weɪt tə ɡəʊ",
            "pos": "口语",
            "en": "I can't wait to go to the zoo!",
            "cn": "我等不及要去动物园了！"
          }
        ]
      },
      {
        "no": 5,
        "title": "What are living things?",
        "cn": "什么是生物？",
        "words": [
          {
            "w": "get sunlight",
            "zh": "获取阳光",
            "ipa": "ɡet ˈsʌnlaɪt",
            "pos": "短语",
            "en": "Plants need to get sunlight every day.",
            "cn": "植物每天需要获取阳光。"
          },
          {
            "w": "get food and water",
            "zh": "获取食物和水",
            "ipa": "ɡet fuːd ənd ˈwɔːtə",
            "pos": "短语",
            "en": "Animals need to get food and water.",
            "cn": "动物需要获取食物和水。"
          },
          {
            "w": "grow",
            "zh": "生长",
            "ipa": "ɡrəʊ",
            "pos": "动词",
            "en": "Seeds grow into big plants.",
            "cn": "种子长成大植物。"
          },
          {
            "w": "change",
            "zh": "变化",
            "ipa": "tʃeɪndʒ",
            "pos": "动词/名词",
            "en": "The weather changes fast in spring.",
            "cn": "春天天气变化很快。"
          },
          {
            "w": "move",
            "zh": "移动",
            "ipa": "muːv",
            "pos": "动词",
            "en": "Some animals move to the south.",
            "cn": "一些动物搬到南方去。"
          },
          {
            "w": "living",
            "zh": "有生命的",
            "ipa": "ˈlɪvɪŋ",
            "pos": "形容词",
            "en": "A bird is a living thing.",
            "cn": "鸟是有生命的生物。"
          },
          {
            "w": "non-living",
            "zh": "无生命的",
            "ipa": "ˌnɒn ˈlɪvɪŋ",
            "pos": "形容词",
            "en": "A stone is a non-living thing.",
            "cn": "石头是无生命的物体。"
          },
          {
            "w": "thing",
            "zh": "东西",
            "ipa": "θɪŋ",
            "pos": "名词",
            "en": "What things do you see around you?",
            "cn": "你周围看到了什么东西？"
          },
          {
            "w": "air",
            "zh": "空气",
            "ipa": "eə",
            "pos": "名词",
            "en": "We need clean air to live.",
            "cn": "我们需要干净的空气生存。"
          },
          {
            "w": "by themselves",
            "zh": "独自地；无需外力地",
            "ipa": "baɪ ðəmˈselvz",
            "pos": "短语",
            "en": "Birds can fly by themselves.",
            "cn": "小鸟能自己飞。"
          },
          {
            "w": "important",
            "zh": "重要的",
            "ipa": "ɪmˈpɔːtnt",
            "pos": "形容词",
            "syl": "im-por-tant",
            "en": "Water is important for every living thing.",
            "cn": "水对每个生物都很重要。"
          },
          {
            "w": "by itself",
            "zh": "独自地；无需外力地",
            "ipa": "baɪ ɪtˈself",
            "pos": "短语",
            "en": "The door opened by itself.",
            "cn": "门自己开了。"
          },
          {
            "w": "look around",
            "zh": "环顾",
            "ipa": "lʊk əˈraʊnd",
            "pos": "短语",
            "en": "Look around and find the changes.",
            "cn": "环顾四周，找找变化。"
          }
        ]
      },
      {
        "no": 6,
        "title": "Why should we take care of the Earth?",
        "cn": "我们为什么应该关爱地球？",
        "words": [
          {
            "w": "smoke",
            "zh": "烟",
            "ipa": "sməʊk",
            "pos": "名词",
            "en": "There is too much smoke in the air.",
            "cn": "空气中有太多烟。"
          },
          {
            "w": "dirty",
            "zh": "脏的",
            "ipa": "ˈdɜːti",
            "pos": "形容词",
            "en": "The river looks dirty and dark.",
            "cn": "这条河又脏又暗。"
          },
          {
            "w": "rubbish",
            "zh": "垃圾",
            "ipa": "ˈrʌbɪʃ",
            "pos": "名词",
            "en": "Please put the rubbish in the bin.",
            "cn": "请把垃圾放进垃圾桶。"
          },
          {
            "w": "recycle",
            "zh": "回收利用",
            "ipa": "ˌriːˈsaɪkl",
            "pos": "动词",
            "syl": "re-cy-cle",
            "en": "We should recycle paper and bottles.",
            "cn": "我们应该回收纸张和瓶子。"
          },
          {
            "w": "reduce",
            "zh": "减少",
            "ipa": "rɪˈdjuːs",
            "pos": "动词",
            "en": "We can reduce waste every day.",
            "cn": "我们可以每天减少垃圾。"
          },
          {
            "w": "natural resources",
            "zh": "自然资源",
            "ipa": "ˈnætʃrəl rɪˈzɔːsɪz",
            "pos": "名词",
            "en": "We must protect natural resources.",
            "cn": "我们必须保护自然资源。"
          },
          {
            "w": "call",
            "zh": "把……叫作",
            "ipa": "kɔːl",
            "pos": "动词",
            "en": "We call it clean energy.",
            "cn": "我们把它叫做清洁能源。"
          },
          {
            "w": "wood",
            "zh": "木材",
            "ipa": "wʊd",
            "pos": "名词",
            "en": "This chair is made of wood.",
            "cn": "这把椅子是木头做的。"
          },
          {
            "w": "land",
            "zh": "土地",
            "ipa": "lænd",
            "pos": "名词",
            "en": "We should not waste good land.",
            "cn": "我们不应浪费好土地。"
          },
          {
            "w": "why",
            "zh": "为什么",
            "ipa": "waɪ",
            "pos": "疑问副词",
            "en": "Why should we take care of the Earth?",
            "cn": "我们为什么应该关爱地球？"
          },
          {
            "w": "clean",
            "zh": "干净的",
            "ipa": "kliːn",
            "pos": "形容词",
            "en": "Our city is clean and green.",
            "cn": "我们的城市又干净又绿。"
          },
          {
            "w": "hurt",
            "zh": "伤害",
            "ipa": "hɜːt",
            "pos": "动词",
            "en": "Dirty air can hurt us.",
            "cn": "脏空气会伤害我们。"
          },
          {
            "w": "factory",
            "zh": "工厂",
            "ipa": "ˈfæktri",
            "pos": "名词",
            "syl": "fac-to-ry",
            "en": "The factory makes many cars.",
            "cn": "这家工厂制造许多汽车。"
          },
          {
            "w": "near",
            "zh": "在……附近",
            "ipa": "nɪə",
            "pos": "介词",
            "en": "There is a park near my home.",
            "cn": "我家附近有一个公园。"
          },
          {
            "w": "those",
            "zh": "那些",
            "ipa": "ðəʊz",
            "pos": "代词",
            "en": "Those trees help keep the air clean.",
            "cn": "那些树木帮助保持空气干净。"
          },
          {
            "w": "turn off",
            "zh": "关掉",
            "ipa": "ˌtɜːn ˈɒf",
            "pos": "短语",
            "en": "Turn off the lights before you leave.",
            "cn": "离开前关掉灯。"
          }
        ]
      },
      {
        "no": 7,
        "title": "How do we celebrate festivals?",
        "cn": "我们怎样庆祝节日？",
        "words": [
          {
            "w": "aunt",
            "zh": "阿姨；姑母；姨母；伯母；舅母；婶母",
            "ipa": "ɑːnt",
            "pos": "名词",
            "en": "My aunt lives in Shenzhen.",
            "cn": "我阿姨住在深圳。"
          },
          {
            "w": "uncle",
            "zh": "舅父；叔父；伯父；姑父；姨父",
            "ipa": "ˈʌŋkl",
            "pos": "名词",
            "en": "My uncle teaches us English.",
            "cn": "我舅舅教我们英语。"
          },
          {
            "w": "together",
            "zh": "一起",
            "ipa": "təˈɡeðə",
            "pos": "副词",
            "syl": "to-ge-ther",
            "en": "We celebrate the festival together.",
            "cn": "我们一起庆祝节日。"
          },
          {
            "w": "celebrate",
            "zh": "庆祝",
            "ipa": "ˈselɪbreɪt",
            "pos": "动词",
            "syl": "cel-e-brate",
            "en": "People celebrate festivals with their families.",
            "cn": "人们和家人一起庆祝节日。"
          },
          {
            "w": "main",
            "zh": "主要的",
            "ipa": "meɪn",
            "pos": "形容词",
            "en": "Dumplings are the main food at the festival.",
            "cn": "饺子是节日里的主要食物。"
          },
          {
            "w": "eve",
            "zh": "前夕",
            "ipa": "iːv",
            "pos": "名词",
            "en": "We have a big dinner on New Year's Eve.",
            "cn": "除夕我们吃一顿大餐。"
          },
          {
            "w": "stocking",
            "zh": "长筒袜",
            "ipa": "ˈstɒkɪŋ",
            "pos": "名词",
            "en": "She hung a red stocking by the fire.",
            "cn": "她把一只红长筒袜挂在火边。"
          },
          {
            "w": "visit relatives",
            "zh": "拜访亲戚；探亲",
            "ipa": "ˈvɪzɪt ˈrelətɪvz",
            "pos": "短语",
            "en": "We visit relatives during the Spring Festival.",
            "cn": "春节期间我们走亲戚。"
          },
          {
            "w": "eat mooncakes",
            "zh": "吃月饼",
            "ipa": "iːt ˈmuːnkeɪks",
            "pos": "短语",
            "en": "We eat mooncakes at Mid-Autumn Festival.",
            "cn": "中秋节我们吃月饼。"
          },
          {
            "w": "have a dragon boat race",
            "zh": "进行龙舟比赛",
            "ipa": "hæv ə ˈdræɡən bəʊt reɪs",
            "pos": "短语",
            "en": "People have a dragon boat race at Dragon Boat Festival.",
            "cn": "端午节人们举行龙舟比赛。"
          },
          {
            "w": "watch lanterns",
            "zh": "赏花灯",
            "ipa": "wɒtʃ ˈlæntənz",
            "pos": "短语",
            "en": "We watch lanterns at the festival.",
            "cn": "节日里我们赏花灯。"
          },
          {
            "w": "next month",
            "zh": "下个月",
            "ipa": "nekst mʌnθ",
            "pos": "短语",
            "en": "We will visit Uncle Li next month.",
            "cn": "我们下个月去看李叔叔。"
          },
          {
            "w": "make jiaozi",
            "zh": "包饺子",
            "ipa": "meɪk ˌdʒaʊˈdzuː",
            "pos": "短语",
            "en": "We make jiaozi with grandma.",
            "cn": "我和奶奶一起包饺子。"
          },
          {
            "w": "watch a lion dance",
            "zh": "观看舞狮表演",
            "ipa": "wɒtʃ ə ˈlaɪən dɑːns",
            "pos": "短语",
            "en": "We watch a lion dance at the festival.",
            "cn": "节日里我们观看舞狮表演。"
          },
          {
            "w": "have a big meal",
            "zh": "吃大餐",
            "ipa": "hæv ə bɪɡ miːl",
            "pos": "短语",
            "en": "We have a big meal on New Year's Eve.",
            "cn": "除夕我们吃大餐。"
          },
          {
            "w": "put up",
            "zh": "搭建；张贴；挂起",
            "ipa": "pʊt ˈʌp",
            "pos": "短语",
            "en": "We put up lanterns before the festival.",
            "cn": "节日前我们挂起花灯。"
          }
        ]
      },
      {
        "no": 8,
        "title": "How does music make us feel?",
        "cn": "音乐让我们有怎样的感受？",
        "words": [
          {
            "w": "fast",
            "zh": "快的",
            "ipa": "fɑːst",
            "pos": "形容词",
            "en": "This song is very fast.",
            "cn": "这首歌很快。"
          },
          {
            "w": "slow",
            "zh": "慢的",
            "ipa": "sləʊ",
            "pos": "形容词",
            "en": "The slow song makes me relaxed.",
            "cn": "慢歌让我放松。"
          },
          {
            "w": "excited",
            "zh": "兴奋的",
            "ipa": "ɪkˈsaɪtɪd",
            "pos": "形容词",
            "syl": "ex-cit-ed",
            "en": "I am excited about the concert.",
            "cn": "我对音乐会很兴奋。"
          },
          {
            "w": "unhappy",
            "zh": "不开心的",
            "ipa": "ʌnˈhæpi",
            "pos": "形容词",
            "syl": "un-hap-py",
            "en": "Why are you unhappy, Tom?",
            "cn": "汤姆，你为什么不开心？"
          },
          {
            "w": "feel",
            "zh": "觉得；感到",
            "ipa": "fiːl",
            "pos": "动词",
            "en": "I feel happy when I sing.",
            "cn": "唱歌时我感到快乐。"
          },
          {
            "w": "feeling",
            "zh": "感情；情绪",
            "ipa": "ˈfiːlɪŋ",
            "pos": "名词",
            "en": "Music can change our feelings.",
            "cn": "音乐能改变我们的情绪。"
          },
          {
            "w": "relaxed",
            "zh": "放松的",
            "ipa": "rɪˈlækst",
            "pos": "形容词",
            "en": "I feel relaxed after listening to music.",
            "cn": "听音乐后我感到放松。"
          },
          {
            "w": "person",
            "zh": "人",
            "ipa": "ˈpɜːsn",
            "pos": "名词",
            "en": "Each person likes different music.",
            "cn": "每个人都喜欢不同的音乐。"
          },
          {
            "w": "imagination",
            "zh": "想象；想象力",
            "ipa": "ɪˌmædʒɪˈneɪʃn",
            "pos": "名词",
            "syl": "im-ag-i-na-tion",
            "en": "She has a rich imagination.",
            "cn": "她想象力丰富。"
          },
          {
            "w": "imagine",
            "zh": "想象",
            "ipa": "ɪˈmædʒɪn",
            "pos": "动词",
            "syl": "im-ag-ine",
            "en": "I can imagine life under the sea.",
            "cn": "我能想象海底的生活。"
          },
          {
            "w": "all over the world",
            "zh": "世界各地",
            "ipa": "ˌɔːl ˈəʊvə ðə ˈwɜːld",
            "pos": "短语",
            "en": "People all over the world love music.",
            "cn": "世界各地的人都喜爱音乐。"
          },
          {
            "w": "China",
            "zh": "中国",
            "ipa": "ˈtʃaɪnə",
            "pos": "专有名词",
            "en": "I love my country, China.",
            "cn": "我爱我的国家中国。"
          },
          {
            "w": "France",
            "zh": "法国",
            "ipa": "frɑːns",
            "pos": "专有名词",
            "en": "Paris is a city in France.",
            "cn": "巴黎是法国的一座城市。"
          },
          {
            "w": "UK",
            "zh": "英国",
            "ipa": "ˌjuː ˈkeɪ",
            "pos": "专有名词",
            "en": "Big Ben is in the UK.",
            "cn": "大本钟在英国。"
          },
          {
            "w": "Paris",
            "zh": "巴黎",
            "ipa": "ˈpærɪs",
            "pos": "专有名词",
            "en": "I want to visit Paris one day.",
            "cn": "我想有一天去巴黎。"
          },
          {
            "w": "the Eiffel Tower",
            "zh": "埃菲尔铁塔",
            "ipa": "ði ˌaɪfəl ˈtaʊə",
            "pos": "专有名词",
            "en": "The Eiffel Tower is in Paris.",
            "cn": "埃菲尔铁塔在巴黎。"
          },
          {
            "w": "Big Ben",
            "zh": "大本钟",
            "ipa": "ˌbɪɡ ˈben",
            "pos": "专有名词",
            "en": "Big Ben is a famous clock.",
            "cn": "大本钟是一座著名的钟。"
          },
          {
            "w": "Venice",
            "zh": "威尼斯",
            "ipa": "ˈvenɪs",
            "pos": "专有名词",
            "en": "Venice is a beautiful city in Italy.",
            "cn": "威尼斯是意大利的一座美丽的城市。"
          },
          {
            "w": "Italy",
            "zh": "意大利",
            "ipa": "ˈɪtəli",
            "pos": "专有名词",
            "en": "I would like to visit Italy.",
            "cn": "我想去意大利看看。"
          },
          {
            "w": "Suzhou",
            "zh": "苏州",
            "ipa": "ˌsuːˈdʒəʊ",
            "pos": "专有名词",
            "en": "Suzhou is famous for its gardens.",
            "cn": "苏州以其园林闻名。"
          },
          {
            "w": "Asia",
            "zh": "亚洲",
            "ipa": "ˈeɪʒə",
            "pos": "专有名词",
            "en": "China is in the east of Asia.",
            "cn": "中国在亚洲东部。"
          },
          {
            "w": "the Great Wall",
            "zh": "长城",
            "ipa": "ðə ɡreɪt wɔːl",
            "pos": "专有名词",
            "en": "The Great Wall is very long.",
            "cn": "长城非常长。"
          },
          {
            "w": "Beijing roast duck",
            "zh": "北京烤鸭",
            "ipa": "ˌbeɪˈdʒɪŋ rəʊst ˈdʌk",
            "pos": "专有名词",
            "en": "Beijing roast duck is delicious.",
            "cn": "北京烤鸭很好吃。"
          },
          {
            "w": "Europe",
            "zh": "欧洲",
            "ipa": "ˈjərəp",
            "pos": "专有名词",
            "en": "London is a city in Europe.",
            "cn": "伦敦是欧洲的一座城市。"
          },
          {
            "w": "London",
            "zh": "伦敦",
            "ipa": "ˈlʌndən",
            "pos": "专有名词",
            "en": "Tower Bridge is in London.",
            "cn": "塔桥在伦敦。"
          },
          {
            "w": "Tower Bridge",
            "zh": "伦敦塔桥",
            "ipa": "ˌtaʊə ˈbrɪdʒ",
            "pos": "专有名词",
            "en": "Tower Bridge is near the river.",
            "cn": "塔桥在河边。"
          },
          {
            "w": "the British Museum",
            "zh": "大英博物馆",
            "ipa": "ðə ˈbrɪtɪʃ mjuˈziːəm",
            "pos": "专有名词",
            "en": "The British Museum has many old things.",
            "cn": "大英博物馆有许多古老的东西。"
          },
          {
            "w": "the Louvre Museum",
            "zh": "卢浮宫",
            "ipa": "ðə ˈluːvə mjuˈziːəm",
            "pos": "专有名词",
            "en": "The Louvre Museum is in Paris.",
            "cn": "卢浮宫在巴黎。"
          },
          {
            "w": "India",
            "zh": "印度",
            "ipa": "ˈɪndiə",
            "pos": "专有名词",
            "en": "Elephants are common in India.",
            "cn": "在印度大象很常见。"
          },
          {
            "w": "Japan",
            "zh": "日本",
            "ipa": "dʒəˈpæn",
            "pos": "专有名词",
            "en": "My friend lives in Japan.",
            "cn": "我的朋友住在日本。"
          },
          {
            "w": "Canada",
            "zh": "加拿大",
            "ipa": "ˈkænədə",
            "pos": "专有名词",
            "en": "Canada is a big country.",
            "cn": "加拿大是一个大国。"
          },
          {
            "w": "North America",
            "zh": "北美洲",
            "ipa": "ˌnɔːθ əˈmerɪkə",
            "pos": "专有名词",
            "en": "Canada is in North America.",
            "cn": "加拿大在北美洲。"
          },
          {
            "w": "Harbin",
            "zh": "哈尔滨",
            "ipa": "hɑːˈbɪn",
            "pos": "专有名词",
            "en": "Harbin is cold and snowy in winter.",
            "cn": "哈尔滨冬天又冷又有雪。"
          },
          {
            "w": "the Ice and Snow World",
            "zh": "冰雪大世界",
            "ipa": "ði aɪs ənd snəʊ wɜːld",
            "pos": "专有名词",
            "en": "The Ice and Snow World is in Harbin.",
            "cn": "冰雪大世界在哈尔滨。"
          },
          {
            "w": "the Northeast Tiger Forest Park",
            "zh": "东北虎林园",
            "ipa": "ðə ˌnɔːθˈiːst ˈtaɪɡə ˈfɒrɪst pɑːk",
            "pos": "专有名词",
            "en": "Tigers live in the Northeast Tiger Forest Park.",
            "cn": "老虎生活在东北虎林园。"
          },
          {
            "w": "Mount Lushan",
            "zh": "庐山",
            "ipa": "ˌmaʊnt ˈluːʃɑːn",
            "pos": "专有名词",
            "en": "Mount Lushan is a famous mountain.",
            "cn": "庐山是一座著名的山。"
          },
          {
            "w": "the Milky Way",
            "zh": "银河",
            "ipa": "ðə ˈmɪlki weɪ",
            "pos": "专有名词",
            "en": "We can see the Milky Way at night.",
            "cn": "晚上我们能看见银河。"
          },
          {
            "w": "Yan'an",
            "zh": "延安",
            "ipa": "ˌjɑːnˈɑːn",
            "pos": "专有名词",
            "en": "Yan'an is in Shaanxi Province.",
            "cn": "延安在陕西省。"
          },
          {
            "w": "Yan'an Revolutionary Memorial Hall",
            "zh": "延安革命纪念馆",
            "ipa": "ˌjɑːnˈɑːn ˌrevəˈluːʃənəri məˈmɔːriəl hɔːl",
            "pos": "专有名词",
            "en": "We visited Yan'an Revolutionary Memorial Hall last year.",
            "cn": "我们去年参观了延安革命纪念馆。"
          },
          {
            "w": "Pagoda Hill",
            "zh": "宝塔山",
            "ipa": "pəˈɡəʊdə hɪl",
            "pos": "专有名词",
            "en": "Pagoda Hill is in Yan'an.",
            "cn": "宝塔山在延安。"
          },
          {
            "w": "the Hukou Waterfall",
            "zh": "壶口瀑布",
            "ipa": "ðə hʊˈkʊ ˈwɔːtəfɔːl",
            "pos": "专有名词",
            "en": "The Hukou Waterfall is on the Yellow River.",
            "cn": "壶口瀑布在黄河上。"
          },
          {
            "w": "Shaanxi Province",
            "zh": "陕西省",
            "ipa": "ˌʃɑːnˈʃiː ˈprɒvɪns",
            "pos": "专有名词",
            "en": "My uncle lives in Shaanxi Province.",
            "cn": "我叔叔住在陕西省。"
          },
          {
            "w": "the Yellow River",
            "zh": "黄河",
            "ipa": "ðə ˈjeləʊ ˈrɪvə",
            "pos": "专有名词",
            "en": "The Yellow River is very long.",
            "cn": "黄河非常长。"
          },
          {
            "w": "the Palace Museum",
            "zh": "故宫博物院",
            "ipa": "ðə ˈpæləs mjuˈziːəm",
            "pos": "专有名词",
            "en": "The Palace Museum is in Beijing.",
            "cn": "故宫博物院在北京。"
          },
          {
            "w": "Sanya",
            "zh": "三亚",
            "ipa": "sænˈjɑː",
            "pos": "专有名词",
            "en": "Sanya is warm in winter.",
            "cn": "三亚冬天很暖和。"
          },
          {
            "w": "Spring Festival",
            "zh": "春节",
            "ipa": "ˈsprɪŋ ˈfestɪvl",
            "pos": "专有名词",
            "en": "We eat dumplings at the Spring Festival.",
            "cn": "春节期间我们吃饺子。"
          },
          {
            "w": "Lantern Festival",
            "zh": "元宵节",
            "ipa": "ˈlæntən ˈfestɪvl",
            "pos": "专有名词",
            "en": "We watch lanterns at the Lantern Festival.",
            "cn": "元宵节我们赏花灯。"
          },
          {
            "w": "Dragon Boat Festival",
            "zh": "端午节",
            "ipa": "ˈdræɡən bəʊt ˈfestɪvl",
            "pos": "专有名词",
            "en": "We eat zongzi at Dragon Boat Festival.",
            "cn": "端午节我们吃粽子。"
          },
          {
            "w": "Mid-Autumn Festival",
            "zh": "中秋节",
            "ipa": "ˌmɪdɔːˈtʌm ˈfestɪvl",
            "pos": "专有名词",
            "en": "We watch the moon at Mid-Autumn Festival.",
            "cn": "中秋节我们赏月。"
          },
          {
            "w": "Christmas",
            "zh": "圣诞节",
            "ipa": "ˈkrɪsməs",
            "pos": "专有名词",
            "en": "Children sing songs at Christmas.",
            "cn": "圣诞节孩子们唱圣诞歌。"
          }
        ]
      }
    ]
  },
  {
    "id": "hj-sz-4a",
    "grade": 4,
    "term": "上",
    "publisher": "沪教版（深圳）",
    "group": "学校教材",
    "name": "沪教版（深圳）四年级上册",
    "note": "8个单元·共128个词条（含短语、句子与交际用语）。词表来源：教习网·英语朗读宝（yyld.51jiaoxi.com）《2026沪教版（深圳）四年级上册英语单词表汇总》全8单元词表（128条），与公众号『深圳沪教版』《2026新沪教版英语（深圳版）四年级上册课本单词音频》（自称共8单元128词，其Unit 3、Unit 5全词表含词性逐词核对一致）互核；单元标题经21cnjy『沪教版（深圳1-6年级）（新教材）』标签课件（U1/U4/U5/U7/U8）、学科网沪教版·新教材四年级上册备课系列（U6/U7/U8）、book118《2026沪教版英语四年级上册》U3单词讲解课件及B站2026新改版课本精讲视频（U2）核对，均为深圳2026新教材命名，已排除旧版（2015审定，含Unit 5 My friends等旧单元）来源。拿不准的点：①51jiaoxi页面页眉误标『上海教育出版社（辽沈用）』，系该站SEO标签错误，其词表内容与深圳新教材教辅逐单元吻合；②单元中文标题为自拟翻译（来源未提供官方中文标题）；③音标为自标英式（含重音符），来源未提供完整音标文本；④country按来源释义录为『国家』，本单元语境义实为乡村/乡下；⑤单元标题问号有无各来源不一（如U4作What do we buy无问号、U2作Where do animals live未见问号版本）。例句自拟；按公开教辅整理，和课本有出入以课本为准。",
    "units": [
      {
        "no": 1,
        "title": "Where do people live?",
        "cn": "人们住在哪里？",
        "words": [
          {
            "w": "city",
            "zh": "城市",
            "ipa": "/ˈsɪti/",
            "pos": "名词",
            "en": "Many people live in this city.",
            "cn": "许多人住在这座城市。",
            "syl": "ci·ty"
          },
          {
            "w": "building",
            "zh": "建筑物；楼房",
            "ipa": "/ˈbɪldɪŋ/",
            "pos": "名词",
            "en": "There are many tall buildings.",
            "cn": "有许多高高的楼房。",
            "syl": "build·ing"
          },
          {
            "w": "flat",
            "zh": "公寓",
            "ipa": "/flæt/",
            "pos": "名词",
            "en": "My family lives in a flat.",
            "cn": "我住在一套公寓里。"
          },
          {
            "w": "street",
            "zh": "大街；街道",
            "ipa": "/striːt/",
            "pos": "名词",
            "en": "The shop is on this street.",
            "cn": "这家商店在这条街上。"
          },
          {
            "w": "country",
            "zh": "国家",
            "ipa": "/ˈkʌntri/",
            "pos": "名词",
            "en": "My grandparents live in the country.",
            "cn": "我祖父母住在乡下。",
            "syl": "coun·try"
          },
          {
            "w": "farm",
            "zh": "农场",
            "ipa": "/fɑːm/",
            "pos": "名词",
            "en": "He works on a big farm.",
            "cn": "他在一个大农场工作。"
          },
          {
            "w": "house",
            "zh": "房屋；房子",
            "ipa": "/haʊs/",
            "pos": "名词",
            "en": "They live in a small house.",
            "cn": "他们住在一所小房子里。"
          },
          {
            "w": "people",
            "zh": "人；人们",
            "ipa": "/ˈpiːpl/",
            "pos": "名词",
            "en": "Many people live in cities.",
            "cn": "许多人住在城市里。"
          },
          {
            "w": "live",
            "zh": "住；居住",
            "ipa": "/lɪv/",
            "pos": "动词",
            "en": "I live with my family.",
            "cn": "我和家人住在一起。"
          },
          {
            "w": "many",
            "zh": "许多",
            "ipa": "/ˈmeni/",
            "pos": "形容词",
            "en": "There are many trees here.",
            "cn": "这里有许多树。"
          },
          {
            "w": "place",
            "zh": "地方",
            "ipa": "/pleɪs/",
            "pos": "名词",
            "en": "This is a quiet place.",
            "cn": "这是一个安静的地方。"
          },
          {
            "w": "quiet",
            "zh": "安静的",
            "ipa": "/ˈkwaɪət/",
            "pos": "形容词",
            "en": "The country is very quiet.",
            "cn": "乡下非常安静。"
          },
          {
            "w": "all kinds of",
            "zh": "各种各样的",
            "ipa": "/ˌɔːl ˈkaɪndz əv/",
            "pos": "短语",
            "en": "There are all kinds of shops.",
            "cn": "有各种各样的商店。"
          },
          {
            "w": "a lot of",
            "zh": "许多",
            "ipa": "/ə ˈlɒt əv/",
            "pos": "短语",
            "en": "I read a lot of books.",
            "cn": "我读许多书。"
          }
        ]
      },
      {
        "no": 2,
        "title": "Where do animals live?",
        "cn": "动物住在哪里？",
        "words": [
          {
            "w": "eagle",
            "zh": "老鹰",
            "ipa": "/ˈiːɡl/",
            "pos": "名词",
            "en": "An eagle flies very high.",
            "cn": "老鹰飞得很高。",
            "syl": "ea·gle"
          },
          {
            "w": "owl",
            "zh": "猫头鹰",
            "ipa": "/aʊl/",
            "pos": "名词",
            "en": "The owl works at night.",
            "cn": "猫头鹰在夜里活动。"
          },
          {
            "w": "honeybee",
            "zh": "蜜蜂",
            "ipa": "/ˈhʌnibiː/",
            "pos": "名词",
            "en": "A honeybee makes sweet honey.",
            "cn": "蜜蜂酿出甜甜的蜜。",
            "syl": "hon·ey·bee"
          },
          {
            "w": "nest",
            "zh": "巢穴",
            "ipa": "/nest/",
            "pos": "名词",
            "en": "The bird has a small nest.",
            "cn": "这只鸟有一个小巢。"
          },
          {
            "w": "their",
            "zh": "他们的；她们的；它们的",
            "ipa": "/ðeə(r)/",
            "pos": "代词",
            "en": "The birds build their nest here.",
            "cn": "鸟儿们在这里筑巢。"
          },
          {
            "w": "tree hole",
            "zh": "树洞",
            "ipa": "/ˈtriː həʊl/",
            "pos": "名词短语",
            "en": "A snake lives in the tree hole.",
            "cn": "一条蛇住在树洞里。"
          },
          {
            "w": "safe",
            "zh": "安全的",
            "ipa": "/seɪf/",
            "pos": "形容词",
            "en": "The nest is safe and warm.",
            "cn": "这个巢又安全又暖和。"
          },
          {
            "w": "there",
            "zh": "那里；在那里",
            "ipa": "/ðeə(r)/",
            "pos": "副词",
            "en": "There are many bees in it.",
            "cn": "里面有许多蜜蜂。"
          },
          {
            "w": "snake",
            "zh": "蛇",
            "ipa": "/sneɪk/",
            "pos": "名词",
            "en": "A long snake is under the tree.",
            "cn": "一条长蛇在树下。"
          },
          {
            "w": "hive",
            "zh": "蜂巢",
            "ipa": "/haɪv/",
            "pos": "名词",
            "en": "The honeybees live in the hive.",
            "cn": "蜜蜂住在蜂巢里。"
          },
          {
            "w": "under",
            "zh": "在……下面；小于；少于",
            "ipa": "/ˈʌndə(r)/",
            "pos": "介词",
            "en": "The cat is under the tree.",
            "cn": "猫在树下。"
          },
          {
            "w": "at night",
            "zh": "晚上",
            "ipa": "/ət naɪt/",
            "pos": "短语",
            "en": "The owl comes out at night.",
            "cn": "猫头鹰在晚上出来。"
          },
          {
            "w": "make honey",
            "zh": "酿蜜",
            "ipa": "/meɪk ˈhʌni/",
            "pos": "短语",
            "en": "Honeybees make honey from flowers.",
            "cn": "蜜蜂用花酿蜜。"
          }
        ]
      },
      {
        "no": 3,
        "title": "How do we use numbers?",
        "cn": "我们怎样使用数字？",
        "words": [
          {
            "w": "plus",
            "zh": "加；加号",
            "ipa": "/plʌs/",
            "pos": "介词",
            "en": "One plus one is two.",
            "cn": "一加一等于二。"
          },
          {
            "w": "equal",
            "zh": "等于",
            "ipa": "/ˈiːkwəl/",
            "pos": "动词",
            "en": "Two and two equal four.",
            "cn": "二加二等于四。",
            "syl": "e·qual"
          },
          {
            "w": "answer",
            "zh": "答案；回答",
            "ipa": "/ˈɑːnsə(r)/",
            "pos": "名词；动词",
            "en": "Can you answer my question?",
            "cn": "你能回答我的问题吗？",
            "syl": "an·swer"
          },
          {
            "w": "minus",
            "zh": "减；减号",
            "ipa": "/ˈmaɪnəs/",
            "pos": "介词",
            "en": "Five minus two is three.",
            "cn": "五减二等于三。",
            "syl": "mi·nus"
          },
          {
            "w": "odd numbers",
            "zh": "奇数",
            "ipa": "/ɒd ˈnʌmbəz/",
            "pos": "名词短语",
            "en": "One, three and five are odd numbers.",
            "cn": "一、三、五是奇数。"
          },
          {
            "w": "even numbers",
            "zh": "偶数",
            "ipa": "/ˈiːvn ˈnʌmbəz/",
            "pos": "名词短语",
            "en": "Two, four and six are even numbers.",
            "cn": "二、四、六是偶数。"
          },
          {
            "w": "use",
            "zh": "使用",
            "ipa": "/juːz/",
            "pos": "动词",
            "en": "We use numbers every day.",
            "cn": "我们每天使用数字。"
          },
          {
            "w": "help",
            "zh": "帮助",
            "ipa": "/help/",
            "pos": "动词；名词",
            "en": "Math can help you think.",
            "cn": "数学能帮你思考。"
          },
          {
            "w": "count",
            "zh": "（按顺序）数数",
            "ipa": "/kaʊnt/",
            "pos": "动词",
            "en": "Let's count from one to ten.",
            "cn": "我们从一数到十吧。"
          },
          {
            "w": "thing",
            "zh": "东西；事物",
            "ipa": "/θɪŋ/",
            "pos": "名词",
            "en": "Look at this strange thing.",
            "cn": "看这个奇怪的东西。"
          },
          {
            "w": "say",
            "zh": "说",
            "ipa": "/seɪ/",
            "pos": "动词",
            "en": "Can you say these numbers?",
            "cn": "你能说出这些数字吗？"
          },
          {
            "w": "every day",
            "zh": "每天",
            "ipa": "/ˈevri deɪ/",
            "pos": "短语",
            "en": "I read numbers every day.",
            "cn": "我每天读数字。"
          },
          {
            "w": "how many",
            "zh": "（用于问数量）多少",
            "ipa": "/haʊ ˈmeni/",
            "pos": "短语",
            "en": "How many apples do you have?",
            "cn": "你有多少个苹果？"
          }
        ]
      },
      {
        "no": 4,
        "title": "What do we buy?",
        "cn": "我们买什么？",
        "words": [
          {
            "w": "supermarket",
            "zh": "超市",
            "ipa": "/ˈsuːpəmɑːkɪt/",
            "pos": "名词",
            "en": "Mom buys food at the supermarket.",
            "cn": "妈妈在超市买食物。",
            "syl": "su·per·mar·ket"
          },
          {
            "w": "a bag of rice",
            "zh": "一袋米",
            "ipa": "/ə ˈbæɡ əv raɪs/",
            "pos": "短语",
            "en": "I need a bag of rice.",
            "cn": "我需要一袋米。"
          },
          {
            "w": "a box of eggs",
            "zh": "一盒鸡蛋",
            "ipa": "/ə ˈbɒks əv eɡz/",
            "pos": "短语",
            "en": "She bought a box of eggs.",
            "cn": "她买了一盒鸡蛋。"
          },
          {
            "w": "a bottle of juice",
            "zh": "一瓶果汁",
            "ipa": "/ə ˈbɒtl əv dʒuːs/",
            "pos": "短语",
            "en": "He wants a bottle of juice.",
            "cn": "他想要一瓶果汁。"
          },
          {
            "w": "buy",
            "zh": "购买",
            "ipa": "/baɪ/",
            "pos": "动词",
            "en": "We buy food at the market.",
            "cn": "我们在市场买食物。"
          },
          {
            "w": "sell",
            "zh": "出售",
            "ipa": "/sel/",
            "pos": "动词",
            "en": "They sell fresh bread here.",
            "cn": "这里卖新鲜面包。"
          },
          {
            "w": "need",
            "zh": "需要",
            "ipa": "/niːd/",
            "pos": "动词",
            "en": "We need some milk today.",
            "cn": "我们今天需要一些牛奶。"
          },
          {
            "w": "shopping list",
            "zh": "购物单",
            "ipa": "/ˈʃɒpɪŋ lɪst/",
            "pos": "名词短语",
            "en": "Dad made a shopping list.",
            "cn": "爸爸列了一张购物单。"
          },
          {
            "w": "each",
            "zh": "每个",
            "ipa": "/iːtʃ/",
            "pos": "限定词",
            "en": "Each student has a card.",
            "cn": "每个学生有一张卡片。"
          },
          {
            "w": "team",
            "zh": "队；组",
            "ipa": "/tiːm/",
            "pos": "名词",
            "en": "Our team wins the game.",
            "cn": "我们队赢得了比赛。"
          },
          {
            "w": "faster",
            "zh": "更快的",
            "ipa": "/ˈfɑːstə(r)/",
            "pos": "形容词",
            "en": "He runs faster than me.",
            "cn": "他跑得比我快。"
          },
          {
            "w": "candy",
            "zh": "糖果；巧克力",
            "ipa": "/ˈkændi/",
            "pos": "名词",
            "en": "I don't eat much candy.",
            "cn": "我不吃太多糖果。",
            "syl": "can·dy"
          },
          {
            "w": "bread",
            "zh": "面包",
            "ipa": "/bred/",
            "pos": "名词",
            "en": "We need some bread and milk.",
            "cn": "我们需要一些面包和牛奶。"
          },
          {
            "w": "win",
            "zh": "获胜",
            "ipa": "/wɪn/",
            "pos": "动词",
            "en": "I hope we win the race.",
            "cn": "我希望我们赢得比赛。"
          },
          {
            "w": "still",
            "zh": "还；仍然",
            "ipa": "/stɪl/",
            "pos": "副词",
            "en": "We are still shopping now.",
            "cn": "我们现在还在购物。"
          },
          {
            "w": "share",
            "zh": "分享",
            "ipa": "/ʃeə(r)/",
            "pos": "动词",
            "en": "I share my candy with you.",
            "cn": "我和你分享我的糖果。"
          },
          {
            "w": "water",
            "zh": "水；给……浇水",
            "ipa": "/ˈwɔːtə(r)/",
            "pos": "名词；动词",
            "en": "Please water the plants at home.",
            "cn": "请给家里的植物浇水。",
            "syl": "wa·ter"
          },
          {
            "w": "how much",
            "zh": "多少钱；多少",
            "ipa": "/haʊ mʌtʃ/",
            "pos": "短语",
            "en": "How much is this bread?",
            "cn": "这个面包多少钱？"
          },
          {
            "w": "a bar of chocolate",
            "zh": "一块巧克力",
            "ipa": "/ə ˈbɑː əv ˈtʃɒklət/",
            "pos": "短语",
            "en": "She bought a bar of chocolate.",
            "cn": "她买了一块巧克力。"
          },
          {
            "w": "Here they are.",
            "zh": "它们在这里。",
            "ipa": "/hɪə ðeɪ ɑː(r)/",
            "pos": "句子",
            "en": "Here they are, the eggs and milk.",
            "cn": "它们在这儿，鸡蛋和牛奶。"
          },
          {
            "w": "All right.",
            "zh": "好的。",
            "ipa": "/ˌɔːl ˈraɪt/",
            "pos": "句子",
            "en": "All right, let's go home now.",
            "cn": "好的，我们现在回家吧。"
          },
          {
            "w": "What would you like?",
            "zh": "你想要什么？",
            "ipa": "/wɒt wəd juː laɪk/",
            "pos": "句子",
            "en": "What would you like to eat?",
            "cn": "你想吃什么？"
          }
        ]
      },
      {
        "no": 5,
        "title": "How are the seasons different?",
        "cn": "季节有什么不同？",
        "words": [
          {
            "w": "spring",
            "zh": "春天",
            "ipa": "/sprɪŋ/",
            "pos": "名词",
            "en": "Flowers come out in spring.",
            "cn": "花在春天开放。"
          },
          {
            "w": "warm",
            "zh": "温暖的",
            "ipa": "/wɔːm/",
            "pos": "形容词",
            "en": "It is warm in spring.",
            "cn": "春天很暖和。"
          },
          {
            "w": "summer",
            "zh": "夏天",
            "ipa": "/ˈsʌmə(r)/",
            "pos": "名词",
            "en": "It often rains in summer.",
            "cn": "夏天经常下雨。",
            "syl": "sum·mer"
          },
          {
            "w": "hot",
            "zh": "炎热的",
            "ipa": "/hɒt/",
            "pos": "形容词",
            "en": "The soup is too hot.",
            "cn": "这汤太烫了。"
          },
          {
            "w": "autumn",
            "zh": "秋天",
            "ipa": "/ˈɔːtəm/",
            "pos": "名词",
            "en": "Leaves turn yellow in autumn.",
            "cn": "叶子在秋天变黄。",
            "syl": "au·tumn"
          },
          {
            "w": "cool",
            "zh": "凉爽的",
            "ipa": "/kuːl/",
            "pos": "形容词",
            "en": "It is cool in autumn.",
            "cn": "秋天很凉爽。"
          },
          {
            "w": "winter",
            "zh": "冬天",
            "ipa": "/ˈwɪntə(r)/",
            "pos": "名词",
            "en": "It snows in cold winter.",
            "cn": "寒冷的冬天会下雪。",
            "syl": "win·ter"
          },
          {
            "w": "cold",
            "zh": "寒冷的",
            "ipa": "/kəʊld/",
            "pos": "形容词",
            "en": "The weather is very cold.",
            "cn": "天气很冷。"
          },
          {
            "w": "parent",
            "zh": "父亲（或母亲）",
            "ipa": "/ˈpeərənt/",
            "pos": "名词",
            "en": "My parents love me very much.",
            "cn": "我的父母非常爱我。",
            "syl": "par·ent"
          },
          {
            "w": "season",
            "zh": "季节",
            "ipa": "/ˈsiːzn/",
            "pos": "名词",
            "en": "There are four seasons in a year.",
            "cn": "一年有四个季节。"
          },
          {
            "w": "year",
            "zh": "年",
            "ipa": "/jɪə(r)/",
            "pos": "名词",
            "en": "There are twelve months in a year.",
            "cn": "一年有十二个月。"
          },
          {
            "w": "grow",
            "zh": "（使）生长",
            "ipa": "/ɡrəʊ/",
            "pos": "动词",
            "en": "Seeds grow into new plants.",
            "cn": "种子长成新植物。"
          },
          {
            "w": "get",
            "zh": "变得",
            "ipa": "/ɡet/",
            "pos": "动词",
            "en": "The weather gets warm soon.",
            "cn": "天气很快变得暖和。"
          },
          {
            "w": "usually",
            "zh": "通常",
            "ipa": "/ˈjuːʒuəli/",
            "pos": "副词",
            "en": "I usually walk to school.",
            "cn": "我通常走路去上学。",
            "syl": "u·su·al·ly"
          },
          {
            "w": "after",
            "zh": "在……之后",
            "ipa": "/ˈɑːftə(r)/",
            "pos": "介词",
            "en": "We often play after school.",
            "cn": "放学后我们经常玩。"
          },
          {
            "w": "fall",
            "zh": "落下",
            "ipa": "/fɔːl/",
            "pos": "动词",
            "en": "Leaves fall from the trees.",
            "cn": "叶子从树上落下。"
          },
          {
            "w": "turn",
            "zh": "（使）变成",
            "ipa": "/tɜːn/",
            "pos": "动词",
            "en": "Leaves turn yellow and red.",
            "cn": "叶子变得黄和红。"
          },
          {
            "w": "often",
            "zh": "经常",
            "ipa": "/ˈɒfn/",
            "pos": "副词",
            "en": "We often fly kites in spring.",
            "cn": "春天我们经常放风筝。"
          },
          {
            "w": "snow",
            "zh": "下雪；雪",
            "ipa": "/snəʊ/",
            "pos": "名词；动词",
            "en": "It often snows in winter.",
            "cn": "冬天经常下雪。"
          },
          {
            "w": "then",
            "zh": "然后",
            "ipa": "/ðen/",
            "pos": "副词",
            "en": "First we run, then we walk.",
            "cn": "我们先跑，然后走。"
          },
          {
            "w": "begin",
            "zh": "开始",
            "ipa": "/bɪˈɡɪn/",
            "pos": "动词",
            "en": "The new term begins in September.",
            "cn": "新学期九月开始。",
            "syl": "be·gin"
          }
        ]
      },
      {
        "no": 6,
        "title": "What's amazing about plants?",
        "cn": "植物有什么神奇之处？",
        "words": [
          {
            "w": "flower",
            "zh": "花",
            "ipa": "/ˈflaʊə(r)/",
            "pos": "名词",
            "en": "The flowers are very beautiful.",
            "cn": "这些花非常漂亮。",
            "syl": "flow·er"
          },
          {
            "w": "fruit",
            "zh": "果实；水果",
            "ipa": "/fruːt/",
            "pos": "名词",
            "en": "The tree has sweet fruit.",
            "cn": "这棵树结出甜甜的果实。"
          },
          {
            "w": "leaf",
            "zh": "叶子",
            "ipa": "/liːf/",
            "pos": "名词",
            "en": "The leaf is green and big.",
            "cn": "这片叶子又绿又大。"
          },
          {
            "w": "soil",
            "zh": "土壤",
            "ipa": "/sɔɪl/",
            "pos": "名词",
            "en": "Seeds need warm soil to grow.",
            "cn": "种子需要温暖的土壤生长。"
          },
          {
            "w": "sunflower",
            "zh": "向日葵",
            "ipa": "/ˈsʌnflaʊə(r)/",
            "pos": "名词",
            "en": "The sunflower is tall and yellow.",
            "cn": "向日葵又高又黄。",
            "syl": "sun·flow·er"
          },
          {
            "w": "seed",
            "zh": "种子",
            "ipa": "/siːd/",
            "pos": "名词",
            "en": "I put a seed in the soil.",
            "cn": "我把一颗种子放进土里。"
          },
          {
            "w": "put",
            "zh": "放",
            "ipa": "/pʊt/",
            "pos": "动词",
            "en": "Put the seed in the soil.",
            "cn": "把种子放进土壤里。"
          },
          {
            "w": "plant",
            "zh": "植物",
            "ipa": "/plɑːnt/",
            "pos": "名词",
            "en": "Plants need water and sun.",
            "cn": "植物需要水和阳光。"
          },
          {
            "w": "root",
            "zh": "根",
            "ipa": "/ruːt/",
            "pos": "名词",
            "en": "Roots drink water from the soil.",
            "cn": "根从土壤里吸收水分。"
          },
          {
            "w": "tall",
            "zh": "高的",
            "ipa": "/tɔːl/",
            "pos": "形容词",
            "en": "The sunflower is very tall.",
            "cn": "这株向日葵很高。"
          },
          {
            "w": "round",
            "zh": "圆形的",
            "ipa": "/raʊnd/",
            "pos": "形容词",
            "en": "The sunflower head is round.",
            "cn": "向日葵的花盘是圆的。"
          },
          {
            "w": "oil",
            "zh": "食用油",
            "ipa": "/ɔɪl/",
            "pos": "名词",
            "en": "Sunflowers can give us oil.",
            "cn": "向日葵能给我们油。"
          },
          {
            "w": "amazing",
            "zh": "令人惊叹的",
            "ipa": "/əˈmeɪzɪŋ/",
            "pos": "形容词",
            "en": "Plants are amazing little things.",
            "cn": "植物是神奇的小生命。",
            "syl": "a·maz·ing"
          }
        ]
      },
      {
        "no": 7,
        "title": "How do we keep safe on the road?",
        "cn": "我们怎样在路上保持安全？",
        "words": [
          {
            "w": "green light",
            "zh": "绿灯",
            "ipa": "/ɡriːn laɪt/",
            "pos": "名词短语",
            "en": "You can go at the green light.",
            "cn": "绿灯时你可以走。"
          },
          {
            "w": "red light",
            "zh": "红灯",
            "ipa": "/red laɪt/",
            "pos": "名词短语",
            "en": "Stop at the red light, please.",
            "cn": "红灯时请停下。"
          },
          {
            "w": "wait",
            "zh": "等待",
            "ipa": "/weɪt/",
            "pos": "动词",
            "en": "Wait for the green light.",
            "cn": "等待绿灯。"
          },
          {
            "w": "cross",
            "zh": "穿越",
            "ipa": "/krɒs/",
            "pos": "动词",
            "en": "Look both ways before you cross.",
            "cn": "过马路前要看两边。"
          },
          {
            "w": "Mr",
            "zh": "先生",
            "ipa": "/ˈmɪstə(r)/",
            "pos": "名词",
            "en": "Mr Li is our teacher.",
            "cn": "李老师是我们的老师。"
          },
          {
            "w": "way",
            "zh": "路线；道路",
            "ipa": "/weɪ/",
            "pos": "名词",
            "en": "Which way is the park?",
            "cn": "去公园走哪条路？"
          },
          {
            "w": "road",
            "zh": "路；马路",
            "ipa": "/rəʊd/",
            "pos": "名词",
            "en": "Look both ways on the road.",
            "cn": "在马路上要看两边。"
          },
          {
            "w": "should",
            "zh": "应该",
            "ipa": "/ʃʊd/",
            "pos": "情态动词",
            "en": "We should look before we cross.",
            "cn": "过马路前我们应该看。"
          },
          {
            "w": "first",
            "zh": "首先",
            "ipa": "/fɜːst/",
            "pos": "副词",
            "en": "First, look left and right.",
            "cn": "首先，看左边和右边。"
          },
          {
            "w": "left",
            "zh": "左边",
            "ipa": "/left/",
            "pos": "名词；形容词",
            "en": "Turn left at the corner.",
            "cn": "在拐角处向左转。"
          },
          {
            "w": "car",
            "zh": "小汽车",
            "ipa": "/kɑː(r)/",
            "pos": "名词",
            "en": "The car is coming. Wait!",
            "cn": "小汽车来了，等一下！"
          },
          {
            "w": "right",
            "zh": "右边",
            "ipa": "/raɪt/",
            "pos": "名词；形容词",
            "en": "Look right and then left.",
            "cn": "先看右边再看左边。"
          },
          {
            "w": "skate",
            "zh": "滑（滑板）",
            "ipa": "/skeɪt/",
            "pos": "动词",
            "en": "I like to skate in the park.",
            "cn": "我喜欢在公园里滑滑板。"
          },
          {
            "w": "sorry",
            "zh": "对不起",
            "ipa": "/ˈsɒri/",
            "pos": "形容词",
            "en": "Sorry, I am late for class.",
            "cn": "对不起，我上课迟到了。",
            "syl": "sor·ry"
          },
          {
            "w": "kid",
            "zh": "小孩；孩子",
            "ipa": "/kɪd/",
            "pos": "名词",
            "en": "The kids should watch the lights.",
            "cn": "孩子们应该看红绿灯。"
          },
          {
            "w": "late",
            "zh": "迟到",
            "ipa": "/leɪt/",
            "pos": "形容词",
            "en": "Don't be late for school.",
            "cn": "上学不要迟到。"
          },
          {
            "w": "Good job!",
            "zh": "做得好！",
            "ipa": "/ˌɡʊd ˈdʒɒb/",
            "pos": "交际用语",
            "en": "Good job! You crossed safely.",
            "cn": "做得好！你安全地过了马路。"
          },
          {
            "w": "Hurry up!",
            "zh": "快点！",
            "ipa": "/ˈhʌri ʌp/",
            "pos": "交际用语",
            "en": "Hurry up! The light is green.",
            "cn": "快点！绿灯亮了。"
          }
        ]
      },
      {
        "no": 8,
        "title": "What do our grandparents do?",
        "cn": "祖父母是做什么的？",
        "words": [
          {
            "w": "go shopping",
            "zh": "购物",
            "ipa": "/ɡəʊ ˈʃɒpɪŋ/",
            "pos": "动词短语",
            "en": "My mother goes shopping on Sundays.",
            "cn": "我妈妈星期天去购物。"
          },
          {
            "w": "go for a walk",
            "zh": "去散步",
            "ipa": "/ɡəʊ fər ə ˈwɔːk/",
            "pos": "动词短语",
            "en": "Let's go for a walk in the park.",
            "cn": "我们去公园散步吧。"
          },
          {
            "w": "use the internet",
            "zh": "使用互联网",
            "ipa": "/juːz ði ˈɪntənet/",
            "pos": "动词短语",
            "en": "I use the internet to learn English.",
            "cn": "我上网学英语。"
          },
          {
            "w": "do exercise",
            "zh": "锻炼",
            "ipa": "/duː ˈeksəsaɪz/",
            "pos": "动词短语",
            "en": "We should do exercise every day.",
            "cn": "我们应该每天锻炼。"
          },
          {
            "w": "do housework",
            "zh": "做家务",
            "ipa": "/duː ˈhaʊswɜːk/",
            "pos": "动词短语",
            "en": "I help my mom do housework.",
            "cn": "我帮妈妈做家务。"
          },
          {
            "w": "do gardening",
            "zh": "做园艺",
            "ipa": "/duː ˈɡɑːdnɪŋ/",
            "pos": "动词短语",
            "en": "Grandpa likes to do gardening.",
            "cn": "爷爷喜欢做园艺。"
          },
          {
            "w": "grandparent",
            "zh": "祖父（母）；外祖父（母）",
            "ipa": "/ˈɡrænpeərənt/",
            "pos": "名词",
            "en": "I visit my grandparents every week.",
            "cn": "我每周去看祖父母。",
            "syl": "grand·par·ent"
          },
          {
            "w": "week",
            "zh": "星期；周",
            "ipa": "/wiːk/",
            "pos": "名词",
            "en": "We go swimming every week.",
            "cn": "我们每周去游泳。"
          },
          {
            "w": "work",
            "zh": "工作",
            "ipa": "/wɜːk/",
            "pos": "动词；名词",
            "en": "Grandma works in a hospital.",
            "cn": "奶奶在医院工作。"
          },
          {
            "w": "always",
            "zh": "总是",
            "ipa": "/ˈɔːlweɪz/",
            "pos": "副词",
            "en": "Grandpa always gets up early.",
            "cn": "爷爷总是很早起床。"
          },
          {
            "w": "vlog",
            "zh": "视频博客",
            "ipa": "/vlɒɡ/",
            "pos": "名词",
            "en": "She makes a vlog about her day.",
            "cn": "她制作关于她一天的视频博客。"
          },
          {
            "w": "watch",
            "zh": "看；观看",
            "ipa": "/wɒtʃ/",
            "pos": "动词",
            "en": "I watch TV with Grandpa.",
            "cn": "我和爷爷一起看电视。"
          },
          {
            "w": "do tai chi",
            "zh": "打太极拳",
            "ipa": "/duː ˌtaːiː ˈtʃiː/",
            "pos": "动词短语",
            "en": "Grandpa does tai chi in the park.",
            "cn": "爷爷在公园打太极拳。"
          },
          {
            "w": "tidy up",
            "zh": "收拾；整理",
            "ipa": "/ˈtaɪdi ʌp/",
            "pos": "动词短语",
            "en": "Let's tidy up our bedroom.",
            "cn": "我们收拾卧室吧。"
          }
        ]
      }
    ]
  },
  {
    "id": "hj-sz-5b",
    "grade": 5,
    "term": "下",
    "publisher": "沪教版（深圳）",
    "group": "学校教材",
    "name": "沪教版（深圳）五年级下册",
    "note": "依据两个独立公开来源互核整理：①教习网·英语朗读宝『2026沪教版（深圳）五年级下册英语单词表汇总』（yyld.51jiaoxi.com/wuxia/hjbsz_danci.html，逐单元完整词表）；②微信公众号『2026沪教牛津版！五年级英语(下册)电子课本+单词表词汇总表』（2026-01-28，适用地区含深圳，Unit1-12单词总表）。两来源均标注2026新版，单元顺序与命名完全一致（Unit 1 tidy up! 至 Unit 12 the giant's garden，共12单元、无Module结构，区别于旧版深圳用教材的Module 1-4结构），U1/U2/U3/U11/U12词表逐词核对一致。全册正文词表161条（含词组）。拿不准的点：(1) 来源①页面『出版社』栏误标为『上海教育出版社（辽沈用）』，但其版本栏与正文均标沪教版（深圳）且词表与来源②一致，判定为网站模板标注错误；(2) 本册12个单元标题与旧版深圳五下（教育部审定2012/2013）相同，仅单元标题无法完全区分新旧版，但两来源均明确标注2026新版且新版取消Module分组；(3) 来源①Unit 6标题作holiday（单数）、Unit 11作chinese festival（单数），旧版作Holidays/Chinese festivals（复数），本文件按2026来源原文；(4) 来源音标有缺漏或美式混入（如mess注作mes、week缺w、emperor注ˈɛmpəɚ、project注ˈprɑːdʒekt、art room只注ɑːt、mooncake注'mu:nkeɪk、act…out注ækt aut），ipa已按英式带重音符统一规范；(5) 词表含词组与口语表达（如(be) full of、not …any more、Me too类），按来源原样收录；zh按来源原文；例句自拟（五年级水平，5-10词）；syl仅对三个及以上音节的单词给出。按公开教辅整理，和课本有出入以课本为准。",
    "units": [
      {
        "no": 1,
        "title": "tidy up!",
        "cn": "整理！",
        "words": [
          {
            "w": "tidy",
            "zh": "整理；整洁的",
            "ipa": "ˈtaɪdi",
            "pos": "动词/形容词",
            "en": "Please tidy your bedroom now.",
            "cn": "请现在整理你的卧室。"
          },
          {
            "w": "mess",
            "zh": "脏乱；不整洁",
            "ipa": "mes",
            "pos": "名词",
            "en": "Your room is in a mess.",
            "cn": "你的房间很脏乱。"
          },
          {
            "w": "let",
            "zh": "让",
            "ipa": "let",
            "pos": "动词",
            "en": "Let me help you clean it.",
            "cn": "让我帮你整理它。"
          },
          {
            "w": "sock",
            "zh": "短袜",
            "ipa": "sɒk",
            "pos": "名词",
            "en": "Where is my other sock?",
            "cn": "我的另一只袜子在哪里？"
          },
          {
            "w": "yours",
            "zh": "你的；你们的",
            "ipa": "jɔːz",
            "pos": "代词",
            "en": "This red cap is yours.",
            "cn": "这顶红帽子是你的。"
          },
          {
            "w": "cap",
            "zh": "帽子",
            "ipa": "kæp",
            "pos": "名词",
            "en": "I like my new blue cap.",
            "cn": "我喜欢我的新蓝帽子。"
          },
          {
            "w": "mine",
            "zh": "我的",
            "ipa": "maɪn",
            "pos": "代词",
            "en": "The yellow umbrella is mine.",
            "cn": "那把黄伞是我的。"
          },
          {
            "w": "crayon",
            "zh": "彩色蜡笔（或粉笔、铅笔）",
            "ipa": "ˈkreɪən",
            "pos": "名词",
            "en": "Can I borrow your crayon?",
            "cn": "我能借你的蜡笔吗？"
          },
          {
            "w": "umbrella",
            "zh": "伞",
            "ipa": "ʌmˈbrelə",
            "pos": "名词",
            "syl": "um-brel-la",
            "en": "Take an umbrella with you.",
            "cn": "带上一把伞吧。"
          },
          {
            "w": "nail",
            "zh": "指甲",
            "ipa": "neɪl",
            "pos": "名词",
            "en": "Keep your nails clean, Tom.",
            "cn": "汤姆，保持指甲干净。"
          },
          {
            "w": "drop",
            "zh": "使落下；掉落",
            "ipa": "drɒp",
            "pos": "动词",
            "en": "Don't drop the plate, please.",
            "cn": "请不要把盘子弄掉。"
          },
          {
            "w": "stick",
            "zh": "粘贴；粘住",
            "ipa": "stɪk",
            "pos": "动词",
            "en": "Stick the paper on the wall.",
            "cn": "把纸贴在墙上。"
          },
          {
            "w": "second",
            "zh": "秒（时间单位）",
            "ipa": "ˈsekənd",
            "pos": "名词",
            "en": "Wait for me a second.",
            "cn": "等我一秒。"
          },
          {
            "w": "hers",
            "zh": "她的",
            "ipa": "hɜːz",
            "pos": "代词",
            "en": "The green bag is hers.",
            "cn": "那个绿包是她的。"
          },
          {
            "w": "theirs",
            "zh": "他们的；她们的；它们的",
            "ipa": "ˈðeəz",
            "pos": "代词",
            "en": "These desks are theirs.",
            "cn": "这些课桌是他们的。"
          },
          {
            "w": "tidy up",
            "zh": "把……整理好",
            "ipa": "ˈtaɪdi ʌp",
            "pos": "短语",
            "en": "Let's tidy up our classroom.",
            "cn": "我们把教室整理好吧。"
          },
          {
            "w": "(be) full of",
            "zh": "装满……；充满……",
            "ipa": "fʊl əv",
            "pos": "短语",
            "en": "The box is full of toys.",
            "cn": "盒子里装满了玩具。"
          },
          {
            "w": "a few",
            "zh": "几个；一些",
            "ipa": "ə fjuː",
            "pos": "短语",
            "en": "I have a few books here.",
            "cn": "我这里有几本书。"
          }
        ]
      },
      {
        "no": 2,
        "title": "our new home",
        "cn": "我们的新家",
        "words": [
          {
            "w": "why",
            "zh": "为什么",
            "ipa": "waɪ",
            "pos": "副词",
            "en": "Why do you like this home?",
            "cn": "你为什么喜欢这个家？"
          },
          {
            "w": "because",
            "zh": "因为",
            "ipa": "bɪˈkɒz",
            "pos": "连词",
            "syl": "be-caus-e",
            "en": "I like it because it is bright.",
            "cn": "我喜欢它，因为它很明亮。"
          },
          {
            "w": "study",
            "zh": "书房；学习",
            "ipa": "ˈstʌdi",
            "pos": "名词/动词",
            "en": "Dad reads books in the study.",
            "cn": "爸爸在书房里看书。"
          },
          {
            "w": "dining room",
            "zh": "餐室；餐厅",
            "ipa": "ˈdaɪnɪŋ ruːm",
            "pos": "名词",
            "en": "We have dinner in the dining room.",
            "cn": "我们在餐厅吃晚饭。"
          },
          {
            "w": "wild goose",
            "zh": "大雁（复数wild geese）",
            "ipa": "waɪld ɡuːs",
            "pos": "名词",
            "en": "Wild geese fly south in autumn.",
            "cn": "大雁秋天飞向南方。"
          },
          {
            "w": "change",
            "zh": "改变；变化",
            "ipa": "tʃeɪndʒ",
            "pos": "动词/名词",
            "en": "Our home has changed a lot.",
            "cn": "我们的家变化很大。"
          },
          {
            "w": "place",
            "zh": "地方",
            "ipa": "pleɪs",
            "pos": "名词",
            "en": "This is my favourite place.",
            "cn": "这是我最喜欢的地方。"
          },
          {
            "w": "twice",
            "zh": "两次",
            "ipa": "twaɪs",
            "pos": "副词",
            "en": "I water the flowers twice a week.",
            "cn": "我每周给花浇两次水。"
          },
          {
            "w": "every",
            "zh": "每；每个",
            "ipa": "ˈevri",
            "pos": "限定词",
            "en": "We clean the house every Saturday.",
            "cn": "我们每个周六打扫房子。"
          },
          {
            "w": "north",
            "zh": "北方；向北",
            "ipa": "nɔːθ",
            "pos": "名词/副词",
            "en": "The birds fly to the north.",
            "cn": "鸟儿向北方飞。"
          },
          {
            "w": "south",
            "zh": "南方；向南",
            "ipa": "saʊθ",
            "pos": "名词/副词",
            "en": "Hainan is in the south.",
            "cn": "海南在南方。"
          },
          {
            "w": "enough",
            "zh": "足够的",
            "ipa": "ɪˈnʌf",
            "pos": "形容词",
            "en": "We have enough room for you.",
            "cn": "我们有足够的空间给你。"
          },
          {
            "w": "then",
            "zh": "然后",
            "ipa": "ðen",
            "pos": "副词",
            "en": "We eat dinner, then watch TV.",
            "cn": "我们吃晚饭，然后看电视。"
          },
          {
            "w": "all day",
            "zh": "一天到晚",
            "ipa": "ˌɔːl ˈdeɪ",
            "pos": "短语",
            "en": "It rained all day yesterday.",
            "cn": "昨天下了一天到晚的雨。"
          }
        ]
      },
      {
        "no": 3,
        "title": "in the future",
        "cn": "在未来",
        "words": [
          {
            "w": "future",
            "zh": "将来；未来",
            "ipa": "ˈfjuːtʃə",
            "pos": "名词",
            "en": "In the future, I will be a teacher.",
            "cn": "将来我会成为一名老师。"
          },
          {
            "w": "stand",
            "zh": "站；站住",
            "ipa": "stænd",
            "pos": "动词",
            "en": "Please stand here and wait.",
            "cn": "请站在这里等。"
          },
          {
            "w": "machine",
            "zh": "机器",
            "ipa": "məˈʃiːn",
            "pos": "名词",
            "en": "This machine can wash clothes.",
            "cn": "这台机器会洗衣服。"
          },
          {
            "w": "will",
            "zh": "将；将会",
            "ipa": "wɪl",
            "pos": "助动词",
            "en": "Robots will do the housework.",
            "cn": "机器人将会做家务。"
          },
          {
            "w": "exercise",
            "zh": "运动；锻炼；活动",
            "ipa": "ˈeksəsaɪz",
            "pos": "名词/动词",
            "en": "I do exercise every morning.",
            "cn": "我每天早上做运动。"
          },
          {
            "w": "early",
            "zh": "早；提早",
            "ipa": "ˈɜːli",
            "pos": "副词/形容词",
            "en": "She gets up early every day.",
            "cn": "她每天很早起床。"
          },
          {
            "w": "easily",
            "zh": "容易地",
            "ipa": "ˈiːzəli",
            "pos": "副词",
            "syl": "i-si-ly",
            "en": "You can learn English easily.",
            "cn": "你能轻松学英语。"
          },
          {
            "w": "hard",
            "zh": "努力地",
            "ipa": "hɑːd",
            "pos": "副词",
            "en": "He studies hard every day.",
            "cn": "他每天努力学习。"
          },
          {
            "w": "more",
            "zh": "更多的",
            "ipa": "mɔː",
            "pos": "形容词",
            "en": "I want to read more books.",
            "cn": "我想读更多的书。"
          },
          {
            "w": "in the future",
            "zh": "将来；在未来",
            "ipa": "ɪn ðə ˈfjuːtʃə",
            "pos": "短语",
            "en": "In the future, schools will be fun.",
            "cn": "将来学校会很有趣。"
          },
          {
            "w": "in front of",
            "zh": "在……前面",
            "ipa": "ɪn frʌnt əv",
            "pos": "短语",
            "en": "The bus stop is in front of me.",
            "cn": "公交站在我的前面。"
          },
          {
            "w": "take a photo",
            "zh": "拍照",
            "ipa": "teɪk ə ˈfəʊtəʊ",
            "pos": "短语",
            "en": "Let's take a photo together.",
            "cn": "我们一起拍照吧。"
          },
          {
            "w": "wear glasses",
            "zh": "戴眼镜",
            "ipa": "weə ˈɡlɑːsɪz",
            "pos": "短语",
            "en": "The old man wears glasses.",
            "cn": "那位老先生戴眼镜。"
          },
          {
            "w": "do exercise",
            "zh": "做运动",
            "ipa": "duː ˈeksəsaɪz",
            "pos": "短语",
            "en": "Do exercise to keep healthy.",
            "cn": "做运动来保持健康。"
          },
          {
            "w": "(be) weak in",
            "zh": "不擅长",
            "ipa": "wiːk ɪn",
            "pos": "短语",
            "en": "I am weak in maths.",
            "cn": "我不擅长数学。"
          },
          {
            "w": "not ... any more",
            "zh": "不再",
            "ipa": "nɒt ˈeni mɔː",
            "pos": "短语",
            "en": "I don't live here any more.",
            "cn": "我不再住在这里了。"
          }
        ]
      },
      {
        "no": 4,
        "title": "reading is fun",
        "cn": "阅读很有趣",
        "words": [
          {
            "w": "storybook",
            "zh": "故事书",
            "ipa": "ˈstɔːribʊk",
            "pos": "名词",
            "syl": "story-book",
            "en": "This storybook is very interesting.",
            "cn": "这本故事书很有趣。"
          },
          {
            "w": "buy",
            "zh": "买",
            "ipa": "baɪ",
            "pos": "动词",
            "en": "I want to buy a dictionary.",
            "cn": "我想买一本词典。"
          },
          {
            "w": "story",
            "zh": "故事",
            "ipa": "ˈstɔːri",
            "pos": "名词",
            "en": "Grandma tells me a story.",
            "cn": "奶奶给我讲一个故事。"
          },
          {
            "w": "dictionary",
            "zh": "字典；词典",
            "ipa": "ˈdɪkʃənri",
            "pos": "名词",
            "syl": "dic-tion-ar-y",
            "en": "Look it up in the dictionary.",
            "cn": "在词典里查它。"
          },
          {
            "w": "magazine",
            "zh": "杂志",
            "ipa": "ˌmæɡəˈziːn",
            "pos": "名词",
            "syl": "mag-a-zine",
            "en": "She reads a magazine every week.",
            "cn": "她每周读一本杂志。"
          },
          {
            "w": "newspaper",
            "zh": "报纸",
            "ipa": "ˈnjuːzpeɪpə",
            "pos": "名词",
            "syl": "news-pa-per",
            "en": "Dad reads a newspaper after breakfast.",
            "cn": "爸爸早饭后看报纸。"
          },
          {
            "w": "week",
            "zh": "周；星期",
            "ipa": "wiːk",
            "pos": "名词",
            "en": "We have a test this week.",
            "cn": "这周我们有一个测验。"
          },
          {
            "w": "student",
            "zh": "学生",
            "ipa": "ˈstjuːdnt",
            "pos": "名词",
            "en": "Every student likes reading books.",
            "cn": "每个学生都喜欢读书。"
          },
          {
            "w": "poster",
            "zh": "海报",
            "ipa": "ˈpəʊstə",
            "pos": "名词",
            "en": "I made a poster for the class.",
            "cn": "我为班级做了一张海报。"
          },
          {
            "w": "best",
            "zh": "最好的",
            "ipa": "best",
            "pos": "形容词/副词",
            "en": "This is my best story.",
            "cn": "这是我最好的故事。"
          },
          {
            "w": "writer",
            "zh": "作家",
            "ipa": "ˈraɪtə",
            "pos": "名词",
            "en": "That writer sells many books.",
            "cn": "那位作家有很多书卖。"
          },
          {
            "w": "over there",
            "zh": "在那边",
            "ipa": "ˈəʊvə ðeə",
            "pos": "短语",
            "en": "The books are over there.",
            "cn": "书在那边。"
          },
          {
            "w": "do a survey",
            "zh": "做调查",
            "ipa": "duː ə ˈsɜːveɪ",
            "pos": "短语",
            "en": "We do a survey in class.",
            "cn": "我们在班里做调查。"
          },
          {
            "w": "act ... out",
            "zh": "表演（出来）",
            "ipa": "ækt aʊt",
            "pos": "短语",
            "en": "Let's act the story out.",
            "cn": "把这个故事表演出来吧。"
          }
        ]
      },
      {
        "no": 5,
        "title": "at the weekend",
        "cn": "在周末",
        "words": [
          {
            "w": "weekend",
            "zh": "周末",
            "ipa": "ˌwiːk ˈend",
            "pos": "名词",
            "en": "We visit grandma at the weekend.",
            "cn": "我们周末去看奶奶。"
          },
          {
            "w": "stay",
            "zh": "待；暂住；逗留",
            "ipa": "steɪ",
            "pos": "动词",
            "en": "Let's stay at home today.",
            "cn": "今天我们待在家里吧。"
          },
          {
            "w": "film",
            "zh": "电影",
            "ipa": "fɪlm",
            "pos": "名词",
            "en": "The film starts at six.",
            "cn": "电影六点开始。"
          },
          {
            "w": "boat",
            "zh": "小船；舟",
            "ipa": "bəʊt",
            "pos": "名词",
            "en": "We row a boat on the lake.",
            "cn": "我们在湖上划船。"
          },
          {
            "w": "plan",
            "zh": "安排；计划",
            "ipa": "plæn",
            "pos": "动词/名词",
            "en": "We plan a trip for Sunday.",
            "cn": "我们计划周日去旅行。"
          },
          {
            "w": "tomorrow",
            "zh": "明天",
            "ipa": "təˈmɒrəʊ",
            "pos": "名词/副词",
            "syl": "to-mor-row",
            "en": "See you tomorrow morning.",
            "cn": "明天早上见。"
          },
          {
            "w": "build",
            "zh": "建筑；建造",
            "ipa": "bɪld",
            "pos": "动词",
            "en": "They build a sandcastle on the beach.",
            "cn": "他们在沙滩上建城堡。"
          },
          {
            "w": "next",
            "zh": "紧接着；随后；紧接着的",
            "ipa": "nekst",
            "pos": "副词/形容词",
            "en": "We play football next.",
            "cn": "接下来我们踢足球。"
          },
          {
            "w": "swing",
            "zh": "秋千",
            "ipa": "swɪŋ",
            "pos": "名词",
            "en": "The children are on the swing.",
            "cn": "孩子们在荡秋千。"
          },
          {
            "w": "cry",
            "zh": "哭；喊叫",
            "ipa": "kraɪ",
            "pos": "动词",
            "en": "Don't cry, it is okay.",
            "cn": "别哭，没事的。"
          },
          {
            "w": "until",
            "zh": "直到",
            "ipa": "ənˈtɪl",
            "pos": "连词/介词",
            "en": "We played until it got dark.",
            "cn": "我们玩到天黑。"
          },
          {
            "w": "see a film",
            "zh": "看电影",
            "ipa": "siː ə fɪlm",
            "pos": "短语",
            "en": "Let's see a film tonight.",
            "cn": "我们今晚去看电影吧。"
          },
          {
            "w": "row a boat",
            "zh": "划船",
            "ipa": "rəʊ ə bəʊt",
            "pos": "短语",
            "en": "I can row a boat very well.",
            "cn": "我划船划得很好。"
          }
        ]
      },
      {
        "no": 6,
        "title": "holiday",
        "cn": "假日；假期",
        "words": [
          {
            "w": "holiday",
            "zh": "假日；假期",
            "ipa": "ˈhɒlədeɪ",
            "pos": "名词",
            "syl": "hol-i-day",
            "en": "We have a long holiday.",
            "cn": "我们有一个长假。"
          },
          {
            "w": "clear",
            "zh": "清澈的",
            "ipa": "klɪə",
            "pos": "形容词",
            "en": "The water is very clear.",
            "cn": "水很清澈。"
          },
          {
            "w": "seafood",
            "zh": "海鲜",
            "ipa": "ˈsiːfuːd",
            "pos": "名词",
            "en": "I like eating seafood here.",
            "cn": "我喜欢在这里吃海鲜。"
          },
          {
            "w": "hotel",
            "zh": "旅馆",
            "ipa": "həʊˈtel",
            "pos": "名词",
            "en": "We stayed in a small hotel.",
            "cn": "我们住在一家小旅馆。"
          },
          {
            "w": "island",
            "zh": "岛",
            "ipa": "ˈaɪlənd",
            "pos": "名词",
            "en": "The island is very beautiful.",
            "cn": "这座岛非常美丽。"
          },
          {
            "w": "butterfly",
            "zh": "蝴蝶",
            "ipa": "ˈbʌtəflaɪ",
            "pos": "名词",
            "syl": "but-ter-fly",
            "en": "A butterfly is on the flower.",
            "cn": "一只蝴蝶落在花上。"
          },
          {
            "w": "how long",
            "zh": "多久",
            "ipa": "haʊ lɒŋ",
            "pos": "短语",
            "en": "How long is your holiday?",
            "cn": "你的假期有多久？"
          },
          {
            "w": "go swimming",
            "zh": "去游泳",
            "ipa": "ɡəʊ ˈswɪmɪŋ",
            "pos": "短语",
            "en": "We go swimming every summer.",
            "cn": "我们每年夏天去游泳。"
          },
          {
            "w": "in the south of",
            "zh": "在……的南部",
            "ipa": "ɪn ðə saʊθ əv",
            "pos": "短语",
            "en": "Hainan is in the south of China.",
            "cn": "海南在中国的南部。"
          },
          {
            "w": "all year round",
            "zh": "一年到头",
            "ipa": "ˌɔːl jɪə ˈraʊnd",
            "pos": "短语",
            "en": "It is warm all year round.",
            "cn": "这里一年到头都很暖和。"
          }
        ]
      },
      {
        "no": 7,
        "title": "open day",
        "cn": "开放日",
        "words": [
          {
            "w": "meet",
            "zh": "迎接；会见",
            "ipa": "miːt",
            "pos": "动词",
            "en": "We meet our teachers at the gate.",
            "cn": "我们在校门口迎接老师。"
          },
          {
            "w": "school gate",
            "zh": "校门；校门口",
            "ipa": "skuːl ɡeɪt",
            "pos": "名词",
            "en": "Dad waits at the school gate.",
            "cn": "爸爸在校门口等。"
          },
          {
            "w": "art room",
            "zh": "美术室",
            "ipa": "ˈɑːt ruːm",
            "pos": "名词",
            "en": "The art room is on two.",
            "cn": "美术室在二楼。"
          },
          {
            "w": "hall",
            "zh": "礼堂",
            "ipa": "hɔːl",
            "pos": "名词",
            "en": "The concert is in the hall.",
            "cn": "音乐会在礼堂举行。"
          },
          {
            "w": "finally",
            "zh": "最后",
            "ipa": "ˈfaɪnəli",
            "pos": "副词",
            "syl": "fi-nal-ly",
            "en": "We finally finish the show.",
            "cn": "我们最后完成了演出。"
          },
          {
            "w": "meeting room",
            "zh": "会客室；会议室",
            "ipa": "ˈmiːtɪŋ ruːm",
            "pos": "名词",
            "en": "The teachers are in the meeting room.",
            "cn": "老师们在会议室。"
          },
          {
            "w": "show",
            "zh": "给……看",
            "ipa": "ʃəʊ",
            "pos": "动词",
            "en": "Let me show you my picture.",
            "cn": "让我给你看我的画。"
          },
          {
            "w": "project",
            "zh": "课题",
            "ipa": "ˈprɒdʒekt",
            "pos": "名词",
            "en": "Our project is about animals.",
            "cn": "我们的课题是关于动物的。"
          },
          {
            "w": "board",
            "zh": "布告牌；木板",
            "ipa": "bɔːd",
            "pos": "名词",
            "en": "Look at the board, please.",
            "cn": "请看布告牌。"
          }
        ]
      },
      {
        "no": 8,
        "title": "buying clothes",
        "cn": "买衣服",
        "words": [
          {
            "w": "which",
            "zh": "哪一个；哪一些",
            "ipa": "wɪtʃ",
            "pos": "限定词/代词",
            "en": "Which dress do you like?",
            "cn": "你喜欢哪条裙子？"
          },
          {
            "w": "trousers",
            "zh": "裤子",
            "ipa": "ˈtraʊzəz",
            "pos": "名词",
            "en": "These black trousers are nice.",
            "cn": "这条黑裤子很好看。"
          },
          {
            "w": "size",
            "zh": "尺码",
            "ipa": "saɪz",
            "pos": "名词",
            "en": "What size do you wear?",
            "cn": "你穿什么尺码？"
          },
          {
            "w": "sweater",
            "zh": "毛衣",
            "ipa": "ˈswetə",
            "pos": "名词",
            "en": "This sweater is too big.",
            "cn": "这件毛衣太大了。"
          },
          {
            "w": "coat",
            "zh": "外套；大衣",
            "ipa": "kəʊt",
            "pos": "名词",
            "en": "Put on your warm coat.",
            "cn": "穿上你的暖和外套。"
          },
          {
            "w": "shoe",
            "zh": "鞋",
            "ipa": "ʃuː",
            "pos": "名词",
            "en": "My shoes are under the bed.",
            "cn": "我的鞋在床底下。"
          },
          {
            "w": "emperor",
            "zh": "皇帝",
            "ipa": "ˈempərə",
            "pos": "名词",
            "en": "The emperor loved new clothes.",
            "cn": "皇帝喜欢新衣服。"
          },
          {
            "w": "only",
            "zh": "只有；仅",
            "ipa": "ˈəʊnli",
            "pos": "副词",
            "en": "I have only five yuan.",
            "cn": "我只有五元钱。"
          },
          {
            "w": "nod",
            "zh": "点头",
            "ipa": "nɒd",
            "pos": "动词",
            "en": "She nodded with a big smile.",
            "cn": "她带着大大的笑容点头。"
          },
          {
            "w": "smile",
            "zh": "笑容；微笑",
            "ipa": "smaɪl",
            "pos": "名词/动词",
            "en": "She has a sweet smile.",
            "cn": "她有甜甜的微笑。"
          },
          {
            "w": "money",
            "zh": "钱",
            "ipa": "ˈmʌni",
            "pos": "名词",
            "en": "I save money for a book.",
            "cn": "我存钱买了一本书。"
          },
          {
            "w": "keep",
            "zh": "保持",
            "ipa": "kiːp",
            "pos": "动词",
            "en": "Please keep the classroom clean.",
            "cn": "请保持教室干净。"
          },
          {
            "w": "laugh",
            "zh": "大笑",
            "ipa": "lɑːf",
            "pos": "动词",
            "en": "The joke makes us laugh.",
            "cn": "这个笑话让我们大笑。"
          },
          {
            "w": "try ... on",
            "zh": "试穿（衣物）",
            "ipa": "traɪ ɒn",
            "pos": "短语",
            "en": "May I try the coat on?",
            "cn": "我可以试穿这件外套吗？"
          },
          {
            "w": "put ... on",
            "zh": "穿；戴",
            "ipa": "pʊt ɒn",
            "pos": "短语",
            "en": "Put your hat on, it's cold.",
            "cn": "戴上帽子，天冷。"
          },
          {
            "w": "keep quiet",
            "zh": "保持安静",
            "ipa": "kiːp ˈkwaɪət",
            "pos": "短语",
            "en": "Please keep quiet in the library.",
            "cn": "请在图书馆保持安静。"
          },
          {
            "w": "have a look",
            "zh": "看一看",
            "ipa": "hæv ə lʊk",
            "pos": "短语",
            "en": "Have a look at my new shoes.",
            "cn": "看一看我的新鞋。"
          }
        ]
      },
      {
        "no": 9,
        "title": "seeing the doctor",
        "cn": "看医生",
        "words": [
          {
            "w": "ill",
            "zh": "生病的；不舒服",
            "ipa": "ɪl",
            "pos": "形容词",
            "en": "He is ill and stays home.",
            "cn": "他生病了，待在家里。"
          },
          {
            "w": "wrong",
            "zh": "有毛病；不正常；错误的",
            "ipa": "rɒŋ",
            "pos": "形容词",
            "en": "What's wrong with your leg?",
            "cn": "你的腿怎么了？"
          },
          {
            "w": "headache",
            "zh": "头痛",
            "ipa": "ˈhedeɪk",
            "pos": "名词",
            "en": "I have a bad headache.",
            "cn": "我头痛得厉害。"
          },
          {
            "w": "fever",
            "zh": "发烧；发热",
            "ipa": "ˈfiːvə",
            "pos": "名词",
            "en": "The boy has a high fever.",
            "cn": "这个男孩发高烧。"
          },
          {
            "w": "should",
            "zh": "应该",
            "ipa": "ʃʊd",
            "pos": "情态动词",
            "en": "You should drink more water.",
            "cn": "你应该多喝水。"
          },
          {
            "w": "medicine",
            "zh": "药",
            "ipa": "ˈmedsn",
            "pos": "名词",
            "en": "Take the medicine three times a day.",
            "cn": "这药一天吃三次。"
          },
          {
            "w": "rest",
            "zh": "休息",
            "ipa": "rest",
            "pos": "动词/名词",
            "en": "You need to have a rest.",
            "cn": "你需要休息一下。"
          },
          {
            "w": "toothache",
            "zh": "牙痛",
            "ipa": "ˈtuːθeɪk",
            "pos": "名词",
            "en": "I have a toothache today.",
            "cn": "我今天牙痛。"
          },
          {
            "w": "toothless",
            "zh": "没有牙齿的",
            "ipa": "ˈtuːθləs",
            "pos": "形容词",
            "en": "The old man is toothless.",
            "cn": "那位老人没有牙齿。"
          },
          {
            "w": "present",
            "zh": "礼物",
            "ipa": "ˈpreznt",
            "pos": "名词",
            "en": "This present is for you.",
            "cn": "这份礼物是给你的。"
          },
          {
            "w": "world",
            "zh": "世界",
            "ipa": "wɜːld",
            "pos": "名词",
            "en": "The dentist helps people all over the world.",
            "cn": "牙医帮助全世界的人。"
          },
          {
            "w": "dentist",
            "zh": "牙医",
            "ipa": "ˈdentɪst",
            "pos": "名词",
            "en": "The dentist has a kind smile.",
            "cn": "牙医有亲切的微笑。"
          },
          {
            "w": "have a headache",
            "zh": "头疼",
            "ipa": "hæv ə ˈhedeɪk",
            "pos": "短语",
            "en": "I have a headache, Doctor.",
            "cn": "医生，我头疼。"
          },
          {
            "w": "have a fever",
            "zh": "发烧",
            "ipa": "hæv ə ˈfiːvə",
            "pos": "短语",
            "en": "She has a fever today.",
            "cn": "她今天发烧。"
          },
          {
            "w": "have a cold",
            "zh": "感冒",
            "ipa": "hæv ə kəʊld",
            "pos": "短语",
            "en": "He has a bad cold.",
            "cn": "他得了重感冒。"
          },
          {
            "w": "have a rest",
            "zh": "休息一下",
            "ipa": "hæv ə rest",
            "pos": "短语",
            "en": "You should have a rest now.",
            "cn": "你现在应该休息一下。"
          },
          {
            "w": "get well",
            "zh": "康复",
            "ipa": "ɡet wel",
            "pos": "短语",
            "en": "I hope you get well soon.",
            "cn": "希望你很快康复。"
          },
          {
            "w": "have a toothache",
            "zh": "牙疼",
            "ipa": "hæv ə ˈtuːθeɪk",
            "pos": "短语",
            "en": "Don't eat too much candy, or you will have a toothache.",
            "cn": "别吃太多糖，不然会牙疼。"
          },
          {
            "w": "have a meeting",
            "zh": "开会",
            "ipa": "hæv ə ˈmiːtɪŋ",
            "pos": "短语",
            "en": "The teachers have a meeting now.",
            "cn": "老师们现在在开会。"
          },
          {
            "w": "pull ... out",
            "zh": "把……拔出",
            "ipa": "pʊl aʊt",
            "pos": "短语",
            "en": "The dentist pulled the tooth out.",
            "cn": "牙医把牙拔了出来。"
          }
        ]
      },
      {
        "no": 10,
        "title": "great inventions",
        "cn": "伟大的发明",
        "words": [
          {
            "w": "invention",
            "zh": "发明；创造",
            "ipa": "ɪnˈvenʃn",
            "pos": "名词",
            "en": "The phone is a useful invention.",
            "cn": "电话是一项有用的发明。"
          },
          {
            "w": "watch",
            "zh": "手表",
            "ipa": "wɒtʃ",
            "pos": "名词",
            "en": "My dad wears a new watch.",
            "cn": "我爸爸戴着一块新手表。"
          },
          {
            "w": "anywhere",
            "zh": "任何地方",
            "ipa": "ˈeniweə",
            "pos": "副词",
            "en": "You can go anywhere with a map.",
            "cn": "有了地图你能去任何地方。"
          },
          {
            "w": "travel",
            "zh": "旅行；长途行走",
            "ipa": "ˈtrævl",
            "pos": "动词/名词",
            "en": "People travel around the world.",
            "cn": "人们环游世界。"
          },
          {
            "w": "invent",
            "zh": "发明",
            "ipa": "ɪnˈvent",
            "pos": "动词",
            "en": "Who invented the camera?",
            "cn": "谁发明了相机？"
          },
          {
            "w": "something",
            "zh": "某事；某物",
            "ipa": "ˈsʌmθɪŋ",
            "pos": "代词",
            "en": "I want to eat something.",
            "cn": "我想吃点东西。"
          },
          {
            "w": "myself",
            "zh": "我自己",
            "ipa": "maɪˈself",
            "pos": "代词",
            "en": "I made the model myself.",
            "cn": "这个模型是我自己做的。"
          },
          {
            "w": "camera",
            "zh": "相机",
            "ipa": "ˈkæmərə",
            "pos": "名词",
            "syl": "cam-e-ra",
            "en": "He took photos with a camera.",
            "cn": "他用相机拍了照。"
          },
          {
            "w": "far away from ...",
            "zh": "远离……",
            "ipa": "fɑː əˈweɪ frəm",
            "pos": "短语",
            "en": "My home is far away from school.",
            "cn": "我的家离学校很远。"
          }
        ]
      },
      {
        "no": 11,
        "title": "chinese festival",
        "cn": "中国传统节日",
        "words": [
          {
            "w": "festival",
            "zh": "节日",
            "ipa": "ˈfestɪvl",
            "pos": "名词",
            "en": "The Spring Festival is coming.",
            "cn": "春节快到了。"
          },
          {
            "w": "important",
            "zh": "重要的",
            "ipa": "ɪmˈpɔːtnt",
            "pos": "形容词",
            "syl": "im-por-tant",
            "en": "It is an important festival.",
            "cn": "这是一个重要的节日。"
          },
          {
            "w": "call",
            "zh": "把……叫做",
            "ipa": "kɔːl",
            "pos": "动词",
            "en": "People call it the Spring Festival.",
            "cn": "人们叫它春节。"
          },
          {
            "w": "dumpling",
            "zh": "饺子",
            "ipa": "ˈdʌmplɪŋ",
            "pos": "名词",
            "en": "We eat dumplings at New Year.",
            "cn": "过新年我们吃饺子。"
          },
          {
            "w": "relative",
            "zh": "亲戚",
            "ipa": "ˈrelətɪv",
            "pos": "名词",
            "en": "My relatives come to visit.",
            "cn": "我的亲戚来串门。"
          },
          {
            "w": "red packet",
            "zh": "红包",
            "ipa": "red ˈpækɪt",
            "pos": "名词",
            "en": "Children get red packets happily.",
            "cn": "孩子们开心地收红包。"
          },
          {
            "w": "firework",
            "zh": "烟火；烟花",
            "ipa": "ˈfaɪəwɜːk",
            "pos": "名词",
            "en": "We watch fireworks at night.",
            "cn": "我们晚上看烟花。"
          },
          {
            "w": "monster",
            "zh": "怪物",
            "ipa": "ˈmɒnstə",
            "pos": "名词",
            "en": "The monster scares the children.",
            "cn": "怪物吓到了孩子们。"
          },
          {
            "w": "end",
            "zh": "结尾；结束",
            "ipa": "end",
            "pos": "名词/动词",
            "en": "The story has a happy end.",
            "cn": "这个故事有个快乐的结尾。"
          },
          {
            "w": "village",
            "zh": "村庄",
            "ipa": "ˈvɪlɪdʒ",
            "pos": "名词",
            "en": "The village is very quiet.",
            "cn": "这个村庄很安静。"
          },
          {
            "w": "last",
            "zh": "最后的",
            "ipa": "lɑːst",
            "pos": "形容词",
            "en": "This is our last festival.",
            "cn": "这是我们的最后一个节日。"
          },
          {
            "w": "firecracker",
            "zh": "鞭炮；爆竹",
            "ipa": "ˈfaɪəkrækə",
            "pos": "名词",
            "syl": "fire-crack-er",
            "en": "The firecrackers make a loud noise.",
            "cn": "鞭炮发出很大的声音。"
          },
          {
            "w": "mooncake",
            "zh": "月饼",
            "ipa": "ˈmuːnkeɪk",
            "pos": "名词",
            "en": "I like eating mooncakes in autumn.",
            "cn": "我喜欢在秋天吃月饼。"
          }
        ]
      },
      {
        "no": 12,
        "title": "the giant's garden",
        "cn": "巨人的花园",
        "words": [
          {
            "w": "at the end of ...",
            "zh": "在……的最后（尽头）",
            "ipa": "ət di end əv",
            "pos": "短语",
            "en": "The shop is at the end of the street.",
            "cn": "商店在街道的尽头。"
          },
          {
            "w": "giant",
            "zh": "巨人",
            "ipa": "ˈdʒaɪənt",
            "pos": "名词",
            "en": "A giant lives in the house.",
            "cn": "一个巨人住在房子里。"
          },
          {
            "w": "wall",
            "zh": "墙；围墙",
            "ipa": "wɔːl",
            "pos": "名词",
            "en": "The cat is on the wall.",
            "cn": "猫在围墙上。"
          },
          {
            "w": "kind",
            "zh": "友好的；体贴的",
            "ipa": "kaɪnd",
            "pos": "形容词",
            "en": "The giant is kind to children.",
            "cn": "巨人对孩子们很友好。"
          },
          {
            "w": "through",
            "zh": "穿过",
            "ipa": "θruː",
            "pos": "介词/副词",
            "en": "The light comes through the window.",
            "cn": "光透过窗户照进来。"
          },
          {
            "w": "no entry",
            "zh": "禁止进入",
            "ipa": "nəʊ ˈentri",
            "pos": "短语",
            "en": "The sign says no entry.",
            "cn": "牌子上写着禁止进入。"
          },
          {
            "w": "(be) kind to ...",
            "zh": "对……友好",
            "ipa": "kaɪnd tə",
            "pos": "短语",
            "en": "We should be kind to animals.",
            "cn": "我们应该对动物友好。"
          },
          {
            "w": "knock down",
            "zh": "推倒；拆掉",
            "ipa": "nɒk daʊn",
            "pos": "短语",
            "en": "They will knock down the old wall.",
            "cn": "他们会拆掉那堵旧墙。"
          }
        ]
      }
    ]
  }
,
  {
    "id": "hj-sz-6a",
    "grade": 6,
    "term": "上",
    "publisher": "沪教版（深圳）",
    "group": "学校教材",
    "name": "沪教版（深圳）六年级上册",
    "note": "6个单元·93个词条（含短语及1个句子条目I'm so excited!）。依据2026年9月起深圳全域启用的沪教牛津新版教材（单元标题为疑问句主题式，非旧版Module分组）整理：主词表来源为英语朗读宝/粟氧教育2026沪教版（深圳）六年级上册逐单元单词表（yy.suyang123.com 与 yyld.51jiaoxi.com，同一运营方，计为一个来源），并与21世纪教育网『沪教版（深圳1-6年级）（新教材）』课件学案、预课英语公众号『牛津英语新六上趣味记单词』系列、搜文档《2026-2027学年沪教版（新教材）英语六年级上册每课知识点清单》互核单元标题与词条，均一致。旧版词表（Unit 1 month/cute、Unit 3 healthy 等九/十单元制）已按约束排除。中文释义按来源原文；音标按标准英式词典规范化并补重音符（来源站个别音标有笔误如 spiːd、sel、skiː）；例句为自拟六年级水平简单句（5-10词）。拿不准的点：①来源页出版社栏误标『辽沈用』且页面SEO简介混入旧版单元内容（growing up/animals in danger/e-friends），词条部分经独立来源核对后采用；②U6学案另列 along/important/reason/population/famous 为核心词汇，但主词表U6未收，疑为阅读课拓展词非Word list要求词，未收录；③U5末尾『push down』依来源保留，是否属Word list存疑；④U1『I'm so excited!』为来源词表中的句子条目，依来源保留。按公开教辅整理，和课本有出入以课本为准；例句自拟。",
    "units": [
      {
        "no": 1,
        "title": "Why do people move to new places?",
        "cn": "人们为什么搬到新地方？",
        "words": [
          {
            "w": "meet the neighbours",
            "zh": "结识邻居",
            "ipa": "miːt ðə ˈneɪbəz",
            "pos": "短语",
            "en": "We met the neighbours on our first day.",
            "cn": "我们在第一天就结识了邻居。",
            "syl": ""
          },
          {
            "w": "make new friends",
            "zh": "交新朋友",
            "ipa": "meɪk njuː frendz",
            "pos": "短语",
            "en": "I want to make new friends at school.",
            "cn": "我想在学校交新朋友。",
            "syl": ""
          },
          {
            "w": "go ice skating",
            "zh": "去滑冰",
            "ipa": "ɡəʊ aɪs ˈskeɪtɪŋ",
            "pos": "短语",
            "en": "Let's go ice skating this winter.",
            "cn": "今年冬天我们去滑冰吧。",
            "syl": ""
          },
          {
            "w": "throw snowballs",
            "zh": "扔雪球",
            "ipa": "θrəʊ ˈsnəʊbɔːlz",
            "pos": "短语",
            "en": "The children like to throw snowballs.",
            "cn": "孩子们喜欢扔雪球。",
            "syl": ""
          },
          {
            "w": "ago",
            "zh": "以前",
            "ipa": "əˈɡəʊ",
            "pos": "副词",
            "en": "I moved here two years ago.",
            "cn": "我两年前搬到这里。",
            "syl": "a·go"
          },
          {
            "w": "postcard",
            "zh": "明信片",
            "ipa": "ˈpəʊstkɑːd",
            "pos": "名词",
            "en": "I sent a postcard to my grandma.",
            "cn": "我给奶奶寄了一张明信片。",
            "syl": "post·card"
          },
          {
            "w": "lonely",
            "zh": "孤独的",
            "ipa": "ˈləʊnli",
            "pos": "形容词",
            "en": "I feel lonely in the new city.",
            "cn": "在新城市我感到孤独。",
            "syl": "lone·ly"
          },
          {
            "w": "miss",
            "zh": "想念",
            "ipa": "mɪs",
            "pos": "动词",
            "en": "I miss my old friends very much.",
            "cn": "我很想念我的老朋友。",
            "syl": ""
          },
          {
            "w": "PS",
            "zh": "附言",
            "ipa": "ˌpiː ˈes",
            "pos": "名词",
            "en": "Dad added a PS to his letter.",
            "cn": "爸爸在信末加了附言。",
            "syl": ""
          },
          {
            "w": "homeless",
            "zh": "无家可归的",
            "ipa": "ˈhəʊmləs",
            "pos": "形容词",
            "en": "The homeless man needs our help.",
            "cn": "那位无家可归的人需要我们的帮助。",
            "syl": "home·less"
          },
          {
            "w": "ski",
            "zh": "滑雪",
            "ipa": "skiː",
            "pos": "动词/名词",
            "en": "We can ski on the big hill.",
            "cn": "我们可以在大山上滑雪。",
            "syl": ""
          },
          {
            "w": "raise money",
            "zh": "募捐钱",
            "ipa": "reɪz ˈmʌni",
            "pos": "短语",
            "en": "Students raise money for the sick kids.",
            "cn": "学生们为生病的孩子募捐。",
            "syl": ""
          },
          {
            "w": "I'm so excited!",
            "zh": "我太激动了！",
            "ipa": "aɪm səʊ ɪkˈsaɪtɪd",
            "pos": "句子",
            "en": "I'm so excited about the trip!",
            "cn": "我对这次旅行太激动了！",
            "syl": "ex·cit·ed"
          }
        ]
      },
      {
        "no": 2,
        "title": "Why do we make art?",
        "cn": "我们为什么创作艺术？",
        "words": [
          {
            "w": "ink painting",
            "zh": "水墨画",
            "ipa": "ˈɪŋk ˈpeɪntɪŋ",
            "pos": "短语",
            "en": "My grandpa likes ink painting.",
            "cn": "我爷爷喜欢水墨画。",
            "syl": "paint·ing"
          },
          {
            "w": "oil painting",
            "zh": "油画",
            "ipa": "ˈɔɪl ˈpeɪntɪŋ",
            "pos": "短语",
            "en": "She is painting an oil painting.",
            "cn": "她正在画一幅油画。",
            "syl": "paint·ing"
          },
          {
            "w": "artist",
            "zh": "艺术家",
            "ipa": "ˈɑːtɪst",
            "pos": "名词",
            "en": "The artist draws beautiful pictures.",
            "cn": "这位艺术家画很漂亮。",
            "syl": "art·ist"
          },
          {
            "w": "paintbrush",
            "zh": "画笔",
            "ipa": "ˈpeɪntbrʌʃ",
            "pos": "名词",
            "en": "I need a big paintbrush.",
            "cn": "我需要一支大画笔。",
            "syl": "paint·brush"
          },
          {
            "w": "powerful",
            "zh": "有力量的",
            "ipa": "ˈpaʊəfl",
            "pos": "形容词",
            "en": "Art can be very powerful.",
            "cn": "艺术可以很有力量。",
            "syl": "pow·er·ful"
          },
          {
            "w": "express",
            "zh": "表达",
            "ipa": "ɪkˈspres",
            "pos": "动词",
            "en": "Pictures help us express our feelings.",
            "cn": "图画帮助我们表达情感。",
            "syl": "ex·press"
          },
          {
            "w": "painter",
            "zh": "画家",
            "ipa": "ˈpeɪntə(r)",
            "pos": "名词",
            "en": "The painter works in the garden.",
            "cn": "这位画家在花园里作画。",
            "syl": "paint·er"
          },
          {
            "w": "own",
            "zh": "自己的",
            "ipa": "əʊn",
            "pos": "形容词",
            "en": "Everyone has their own favourite colour.",
            "cn": "每个人都有自己最喜欢的颜色。",
            "syl": ""
          },
          {
            "w": "anyone",
            "zh": "任何人",
            "ipa": "ˈeniwʌn",
            "pos": "代词",
            "en": "Anyone can enjoy great art.",
            "cn": "任何人都能欣赏伟大的艺术。",
            "syl": "an·y·one"
          },
          {
            "w": "share",
            "zh": "分享",
            "ipa": "ʃeə(r)",
            "pos": "动词",
            "en": "I share my drawings with friends.",
            "cn": "我和朋友们分享我的画。",
            "syl": ""
          },
          {
            "w": "touch one's heart",
            "zh": "打动某人的心",
            "ipa": "tʌtʃ wʌnz hɑːt",
            "pos": "短语",
            "en": "Her song touched many people's hearts.",
            "cn": "她的歌打动了许多人的心。",
            "syl": ""
          },
          {
            "w": "show one's feelings",
            "zh": "表现某人的情感",
            "ipa": "ʃəʊ wʌnz ˈfiːlɪŋz",
            "pos": "短语",
            "en": "Art can show our true feelings.",
            "cn": "艺术能展现我们真实的情感。",
            "syl": "feel·ings"
          },
          {
            "w": "be famous for",
            "zh": "因……而出名",
            "ipa": "biː ˈfeɪməs fɔː(r)",
            "pos": "短语",
            "en": "Hangzhou is famous for the West Lake.",
            "cn": "杭州因西湖而闻名。",
            "syl": "fa·mous"
          }
        ]
      },
      {
        "no": 3,
        "title": "How should we protect ourselves?",
        "cn": "我们该如何保护自己？",
        "words": [
          {
            "w": "protect",
            "zh": "保护",
            "ipa": "prəˈtekt",
            "pos": "动词",
            "en": "Helmets protect our heads well.",
            "cn": "头盔很好地保护我们的头。",
            "syl": "pro·tect"
          },
          {
            "w": "warm up",
            "zh": "热身",
            "ipa": "wɔːm ʌp",
            "pos": "短语",
            "en": "We warm up before running.",
            "cn": "跑步前我们要热身。",
            "syl": ""
          },
          {
            "w": "get hurt",
            "zh": "受伤",
            "ipa": "ɡet hɜːt",
            "pos": "短语",
            "en": "Wear pads so you don't get hurt.",
            "cn": "戴上护垫你就不会受伤。",
            "syl": ""
          },
          {
            "w": "call for help",
            "zh": "呼叫救援",
            "ipa": "kɔːl fɔː(r) help",
            "pos": "短语",
            "en": "If in danger, call for help.",
            "cn": "遇到危险就呼救。",
            "syl": ""
          },
          {
            "w": "break",
            "zh": "（使）破，裂，碎",
            "ipa": "breɪk",
            "pos": "动词",
            "en": "Be careful not to break the glass.",
            "cn": "小心别把玻璃打碎了。",
            "syl": ""
          },
          {
            "w": "arm",
            "zh": "手臂",
            "ipa": "ɑːm",
            "pos": "名词",
            "en": "He hurt his left arm playing.",
            "cn": "他玩耍时伤了左臂。",
            "syl": ""
          },
          {
            "w": "skatepark",
            "zh": "滑板运动场",
            "ipa": "ˈskeɪtpɑːk",
            "pos": "名词",
            "en": "We ride bikes at the skatepark.",
            "cn": "我们在滑板场骑车。",
            "syl": "skate·park"
          },
          {
            "w": "luckily",
            "zh": "幸好",
            "ipa": "ˈlʌkɪli",
            "pos": "副词",
            "en": "Luckily, no one was hurt.",
            "cn": "幸好没有人受伤。",
            "syl": "luck·i·ly"
          },
          {
            "w": "helmet",
            "zh": "头盔",
            "ipa": "ˈhelmɪt",
            "pos": "名词",
            "en": "Always wear a helmet when skating.",
            "cn": "滑冰时一定戴头盔。",
            "syl": "hel·met"
          },
          {
            "w": "pad",
            "zh": "防护垫",
            "ipa": "pæd",
            "pos": "名词",
            "en": "Knee pads keep you safe.",
            "cn": "护膝保护你的安全。",
            "syl": ""
          },
          {
            "w": "call an ambulance",
            "zh": "叫救护车",
            "ipa": "kɔːl ən ˈæmbjələns",
            "pos": "短语",
            "en": "Call an ambulance if he is badly hurt.",
            "cn": "如果他伤得很重就叫救护车。",
            "syl": "am·bu·lance"
          },
          {
            "w": "check injuries",
            "zh": "检查受伤情况",
            "ipa": "tʃek ˈɪndʒəriz",
            "pos": "短语",
            "en": "The doctor checked his injuries carefully.",
            "cn": "医生仔细检查了他的伤。",
            "syl": "in·ju·ries"
          },
          {
            "w": "emergency worker",
            "zh": "应急工作人员",
            "ipa": "ɪˈmɜːdʒənsi ˈwɜːkə(r)",
            "pos": "短语",
            "en": "Firefighters are emergency workers.",
            "cn": "消防员是应急工作人员。",
            "syl": "e·mer·gen·cy work·er"
          },
          {
            "w": "X-ray",
            "zh": "X光检查",
            "ipa": "ˈeks reɪ",
            "pos": "名词",
            "en": "The doctor took an X-ray of my arm.",
            "cn": "医生给我的手臂拍了X光。",
            "syl": ""
          },
          {
            "w": "choose",
            "zh": "选择",
            "ipa": "tʃuːz",
            "pos": "动词",
            "en": "Choose the safe way home.",
            "cn": "选择安全的路回家。",
            "syl": ""
          },
          {
            "w": "lost",
            "zh": "迷路的",
            "ipa": "lɒst",
            "pos": "形容词",
            "en": "The lost dog found its way home.",
            "cn": "迷路的狗找到了回家的路。",
            "syl": ""
          }
        ]
      },
      {
        "no": 4,
        "title": "What makes things move?",
        "cn": "什么让物体运动？",
        "words": [
          {
            "w": "push",
            "zh": "推",
            "ipa": "pʊʃ",
            "pos": "动词",
            "en": "Push the door to open it.",
            "cn": "推门就能打开。",
            "syl": ""
          },
          {
            "w": "pull",
            "zh": "拉",
            "ipa": "pʊl",
            "pos": "动词",
            "en": "Pull the rope to move the box.",
            "cn": "拉动绳子移动箱子。",
            "syl": ""
          },
          {
            "w": "heavy",
            "zh": "重的",
            "ipa": "ˈhevi",
            "pos": "形容词",
            "en": "This box is very heavy.",
            "cn": "这个箱子很重。",
            "syl": "hev·y"
          },
          {
            "w": "light",
            "zh": "轻的",
            "ipa": "laɪt",
            "pos": "形容词",
            "en": "The bag is light and small.",
            "cn": "这个包又轻又小。",
            "syl": ""
          },
          {
            "w": "easy",
            "zh": "容易的",
            "ipa": "ˈiːzi",
            "pos": "形容词",
            "en": "This game is easy for me.",
            "cn": "这个游戏对我来说很容易。",
            "syl": "ea·sy"
          },
          {
            "w": "difficult",
            "zh": "难的",
            "ipa": "ˈdɪfɪkəlt",
            "pos": "形容词",
            "en": "The puzzle is not difficult.",
            "cn": "这个谜题不难。",
            "syl": "dif·fi·cult"
          },
          {
            "w": "win",
            "zh": "获胜",
            "ipa": "wɪn",
            "pos": "动词",
            "en": "Our team wants to win the game.",
            "cn": "我们队想赢得比赛。",
            "syl": ""
          },
          {
            "w": "force",
            "zh": "力",
            "ipa": "fɔːs",
            "pos": "名词",
            "en": "You need more force to move it.",
            "cn": "你需要更大的力气移动它。",
            "syl": ""
          },
          {
            "w": "movement",
            "zh": "移动",
            "ipa": "ˈmuːvmənt",
            "pos": "名词",
            "en": "Slow movement helps the turtle.",
            "cn": "缓慢的移动适合乌龟。",
            "syl": "move·ment"
          },
          {
            "w": "towards",
            "zh": "向；朝",
            "ipa": "təˈwɔːdz",
            "pos": "介词",
            "en": "He walked towards the big gate.",
            "cn": "他朝大门走去。",
            "syl": "to·wards"
          },
          {
            "w": "cause",
            "zh": "起因；引起",
            "ipa": "kɔːz",
            "pos": "名词/动词",
            "en": "What causes the ball to move?",
            "cn": "什么导致球运动？",
            "syl": ""
          },
          {
            "w": "speed",
            "zh": "速度",
            "ipa": "spiːd",
            "pos": "名词",
            "en": "The car moves at high speed.",
            "cn": "这辆车高速行驶。",
            "syl": ""
          },
          {
            "w": "tortoise",
            "zh": "陆龟；龟",
            "ipa": "ˈtɔːtəs",
            "pos": "名词",
            "en": "The tortoise moves very slowly.",
            "cn": "这只乌龟爬得很慢。",
            "syl": "tor·toise"
          },
          {
            "w": "yourself",
            "zh": "你自己",
            "ipa": "jɔːˈself",
            "pos": "代词",
            "en": "You can test it yourself.",
            "cn": "你可以亲自测试它。",
            "syl": "your·self"
          }
        ]
      },
      {
        "no": 5,
        "title": "How do inventions change our lives?",
        "cn": "发明如何改变我们的生活？",
        "words": [
          {
            "w": "invention",
            "zh": "发明",
            "ipa": "ɪnˈvenʃn",
            "pos": "名词",
            "en": "The wheel is a great invention.",
            "cn": "轮子是一项伟大的发明。",
            "syl": "in·ven·tion"
          },
          {
            "w": "slide",
            "zh": "滑梯",
            "ipa": "slaɪd",
            "pos": "名词",
            "en": "Kids love the slide in the park.",
            "cn": "孩子们喜欢公园里的滑梯。",
            "syl": ""
          },
          {
            "w": "seesaw",
            "zh": "跷跷板",
            "ipa": "ˈsiːsɔː",
            "pos": "名词",
            "en": "We play on the seesaw together.",
            "cn": "我们一起玩跷跷板。",
            "syl": "see·saw"
          },
          {
            "w": "watch",
            "zh": "手表",
            "ipa": "wɒtʃ",
            "pos": "名词",
            "en": "My watch says two o'clock.",
            "cn": "我的手表显示两点钟。",
            "syl": ""
          },
          {
            "w": "lever",
            "zh": "杠杆",
            "ipa": "ˈliːvə(r)",
            "pos": "名词",
            "en": "The lever helps me lift the box.",
            "cn": "杠杆帮我抬起箱子。",
            "syl": "lev·er"
          },
          {
            "w": "wheel",
            "zh": "轮子",
            "ipa": "wiːl",
            "pos": "名词",
            "en": "Buses have four big wheels.",
            "cn": "公共汽车有四个大轮子。",
            "syl": ""
          },
          {
            "w": "simple",
            "zh": "简单的",
            "ipa": "ˈsɪmpl",
            "pos": "形容词",
            "en": "The machine is simple to use.",
            "cn": "这台机器操作简单。",
            "syl": "sim·ple"
          },
          {
            "w": "machine",
            "zh": "机器",
            "ipa": "məˈʃiːn",
            "pos": "名词",
            "en": "This machine can move heavy things.",
            "cn": "这台机器能移动重物。",
            "syl": "ma·chine"
          },
          {
            "w": "basic",
            "zh": "基本的；基础的",
            "ipa": "ˈbeɪsɪk",
            "pos": "形容词",
            "en": "The wheel is a basic machine part.",
            "cn": "轮子是基本的机器部件。",
            "syl": "ba·sic"
          },
          {
            "w": "everyday",
            "zh": "每天的",
            "ipa": "ˈevrideɪ",
            "pos": "形容词",
            "en": "These are everyday inventions.",
            "cn": "这些都是日常发明。",
            "syl": "ev·ery·day"
          },
          {
            "w": "playground",
            "zh": "游乐场",
            "ipa": "ˈpleɪɡraʊnd",
            "pos": "名词",
            "en": "The seesaw is on the playground.",
            "cn": "跷跷板在游乐场里。",
            "syl": "play·ground"
          },
          {
            "w": "point",
            "zh": "尖端；点",
            "ipa": "pɔɪnt",
            "pos": "名词",
            "en": "Be careful of the point of the nail.",
            "cn": "小心钉子的尖端。",
            "syl": ""
          },
          {
            "w": "truck",
            "zh": "卡车",
            "ipa": "trʌk",
            "pos": "名词",
            "en": "The truck carries heavy stones.",
            "cn": "卡车运送沉重的石头。",
            "syl": ""
          },
          {
            "w": "inside",
            "zh": "在……里",
            "ipa": "ˌɪnˈsaɪd",
            "pos": "介词/副词",
            "en": "The ball rolled inside the house.",
            "cn": "球滚到了屋子里面。",
            "syl": "in·side"
          },
          {
            "w": "tiny",
            "zh": "极小的",
            "ipa": "ˈtaɪni",
            "pos": "形容词",
            "en": "A tiny wheel can move a cart.",
            "cn": "小轮子也能推动手推车。",
            "syl": "ti·ny"
          },
          {
            "w": "ramp",
            "zh": "斜坡；坡道",
            "ipa": "ræmp",
            "pos": "名词",
            "en": "Wheelchairs use ramps to enter buildings.",
            "cn": "轮椅借助坡道进入大楼。",
            "syl": ""
          },
          {
            "w": "wheelchair",
            "zh": "轮椅",
            "ipa": "ˈwiːltʃeə(r)",
            "pos": "名词",
            "en": "The ramp is for wheelchairs.",
            "cn": "这个坡道是给轮椅用的。",
            "syl": "wheel·chair"
          },
          {
            "w": "hill",
            "zh": "山丘；小山",
            "ipa": "hɪl",
            "pos": "名词",
            "en": "Hills are like ramps in nature.",
            "cn": "山丘就像大自然中的坡道。",
            "syl": ""
          },
          {
            "w": "nature",
            "zh": "自然界；大自然",
            "ipa": "ˈneɪtʃə(r)",
            "pos": "名词",
            "en": "We can learn many things from nature.",
            "cn": "我们能从大自然学到很多。",
            "syl": "na·ture"
          },
          {
            "w": "board",
            "zh": "木板",
            "ipa": "bɔːd",
            "pos": "名词",
            "en": "They built the tree house with boards.",
            "cn": "他们用木板搭了树屋。",
            "syl": ""
          },
          {
            "w": "push down",
            "zh": "向下按压",
            "ipa": "pʊʃ daʊn",
            "pos": "短语",
            "en": "Push down the handle to start it.",
            "cn": "向下按压手柄启动它。",
            "syl": ""
          }
        ]
      },
      {
        "no": 6,
        "title": "What is a city?",
        "cn": "城市是什么？",
        "words": [
          {
            "w": "shopping centre",
            "zh": "购物中心",
            "ipa": "ˈʃɒpɪŋ ˈsentə(r)",
            "pos": "短语",
            "en": "There is a big shopping centre near home.",
            "cn": "我家附近有个大购物中心。",
            "syl": "shop·ping cen·tre"
          },
          {
            "w": "art gallery",
            "zh": "美术馆",
            "ipa": "ɑːt ˈɡæləri",
            "pos": "短语",
            "en": "We visited the art gallery on Sunday.",
            "cn": "我们周日参观了美术馆。",
            "syl": "gal·le·ry"
          },
          {
            "w": "amusement park",
            "zh": "游乐园",
            "ipa": "əˈmjuːzmənt pɑːk",
            "pos": "短语",
            "en": "The amusement park opens at nine.",
            "cn": "游乐园九点开门。",
            "syl": "a·muse·ment"
          },
          {
            "w": "historic building",
            "zh": "历史建筑",
            "ipa": "hɪˈstɒrɪk ˈbɪldɪŋ",
            "pos": "短语",
            "en": "This historic building is very old.",
            "cn": "这座历史建筑很古老。",
            "syl": "his·tor·ic build·ing"
          },
          {
            "w": "modern building",
            "zh": "现代建筑",
            "ipa": "ˈmɒdn ˈbɪldɪŋ",
            "pos": "短语",
            "en": "The city has many modern buildings.",
            "cn": "这座城市有许多现代建筑。",
            "syl": "mod·ern build·ing"
          },
          {
            "w": "snapshot",
            "zh": "快照；简介",
            "ipa": "ˈsnæpʃɒt",
            "pos": "名词",
            "en": "I took a snapshot of the tower.",
            "cn": "我给那座塔拍了张快照。",
            "syl": "snap·shot"
          },
          {
            "w": "nobody",
            "zh": "无人",
            "ipa": "ˈnəʊbədi",
            "pos": "代词",
            "en": "Nobody knows the answer to this.",
            "cn": "没人知道这个问题的答案。",
            "syl": "no·bo·dy"
          },
          {
            "w": "bored",
            "zh": "厌倦的",
            "ipa": "bɔːd",
            "pos": "形容词",
            "en": "I never feel bored at home.",
            "cn": "我在家从不觉得无聊。",
            "syl": ""
          },
          {
            "w": "emperor",
            "zh": "皇帝",
            "ipa": "ˈempərə(r)",
            "pos": "名词",
            "en": "The emperor lived in this palace.",
            "cn": "皇帝曾住在这座宫殿里。",
            "syl": "em·per·or"
          },
          {
            "w": "once",
            "zh": "曾经",
            "ipa": "wʌns",
            "pos": "副词",
            "en": "Once there was a king here.",
            "cn": "从前这里有一位国王。",
            "syl": ""
          },
          {
            "w": "opera",
            "zh": "歌剧",
            "ipa": "ˈɒprə",
            "pos": "名词",
            "en": "She likes to sing opera.",
            "cn": "她喜欢唱歌剧。",
            "syl": "op·er·a"
          },
          {
            "w": "sell",
            "zh": "出售",
            "ipa": "sel",
            "pos": "动词",
            "en": "They sell tickets at the gate.",
            "cn": "他们在门口售票。",
            "syl": ""
          },
          {
            "w": "a mix of",
            "zh": "……的混合",
            "ipa": "ə mɪks əv",
            "pos": "短语",
            "en": "The city is a mix of old and new.",
            "cn": "这座城市新旧交融。",
            "syl": ""
          },
          {
            "w": "thousands of",
            "zh": "成千上万的",
            "ipa": "ˈθaʊzndz əv",
            "pos": "短语",
            "en": "Thousands of people visit the city.",
            "cn": "成千上万的人来这座城市。",
            "syl": "thou·sands"
          },
          {
            "w": "take a trip",
            "zh": "去旅行",
            "ipa": "teɪk ə trɪp",
            "pos": "短语",
            "en": "We will take a trip this summer.",
            "cn": "今年夏天我们要去旅行。",
            "syl": ""
          },
          {
            "w": "a drop of",
            "zh": "一滴",
            "ipa": "ə drɒp əv",
            "pos": "短语",
            "en": "Add a drop of water, please.",
            "cn": "请加一滴水。",
            "syl": ""
          }
        ]
      }
    ]
  }
,
  {
    "id": "hj-sz-6b",
    "grade": 6,
    "term": "下",
    "publisher": "沪教版（深圳）",
    "group": "学校教材",
    "name": "沪教版（深圳）六年级下册",
    "note": "共12个单元、137条词条（含短语）。词表来源：教习网·英语朗读宝『2026沪教版（深圳）六年级下册英语单词表汇总』(https://yyld.51jiaoxi.com/liuxia/hjbsz_danci.html) 与粟氧教育·英语朗读宝各单元单词页 (https://yy.suyang123.com/xiaoxue/liunianji/hjbsz_xiace_words1.html 等，Unit1/5/7/8/10/12已逐单元核对一致)，并以学科网『沪教牛津版（深圳用）六年级下册』资料目录互核单元标题（Unit1 You and me … Unit12 The five peas，新版不再按Module分组）。按公开教辅整理，和课本有出入以课本为准；例句自拟。免责与存疑：①两个词表站点页面『出版社』栏均误标为『上海教育出版社（辽沈用）』，与深圳版标签矛盾，疑为站点模板错误；②两站词条与图片CDN同源，互核独立性有限；③本套单元标题与2015审核旧版（Module 1-4分组）完全相同，未找到2026审定版的独立官方词表可逐词比对，词条大概率沿用旧版，请以2026新课本为准；④Unit1的centimeter为美式拼写（组卷网词表作 centimeter/centimetre 两种拼法并存）；⑤来源音标存在字符缺损（如 tape 误作 tep、sweep 误作 swip），ipa 已按标准英式音标并补重音符修正；⑥单元中文标题为自拟翻译，来源未提供；⑦Unit1 词条『get…in』按『get in』收录；⑧Unit7（6条）、Unit11（5条）词条数明显偏少，可能未覆盖课本Word list全部内容。",
    "units": [
      {
        "no": 1,
        "title": "You and me",
        "cn": "你和我",
        "words": [
          {
            "w": "weigh",
            "zh": "有……重；重",
            "ipa": "weɪ",
            "pos": "动词",
            "en": "I weigh forty-five kilograms now.",
            "cn": "我现在体重45公斤。",
            "syl": ""
          },
          {
            "w": "kilogram",
            "zh": "千克；公斤（缩略形式kg）",
            "ipa": "ˈkɪləɡræm",
            "pos": "名词",
            "en": "A watermelon weighs one kilogram.",
            "cn": "一个西瓜重一公斤。",
            "syl": "ki·lo·gram"
          },
          {
            "w": "centimeter",
            "zh": "厘米（缩略形式cm）",
            "ipa": "ˈsentɪmiːtə(r)",
            "pos": "名词",
            "en": "My ruler is thirty centimeters long.",
            "cn": "我的尺子长30厘米。",
            "syl": "cen·ti·me·ter"
          },
          {
            "w": "taller",
            "zh": "更高的",
            "ipa": "ˈtɔːlə(r)",
            "pos": "形容词",
            "en": "Tom is taller than his brother.",
            "cn": "汤姆比他哥哥高。",
            "syl": "tal·ler"
          },
          {
            "w": "fan",
            "zh": "（足球、电影等）迷；爱好者",
            "ipa": "fæn",
            "pos": "名词",
            "en": "He is a big football fan.",
            "cn": "他是个超级足球迷。",
            "syl": ""
          },
          {
            "w": "fantastic",
            "zh": "极好的",
            "ipa": "fænˈtæstɪk",
            "pos": "形容词",
            "en": "We had a fantastic time at the park.",
            "cn": "我们在公园玩得很开心。",
            "syl": "fan·tas·tic"
          },
          {
            "w": "themselves",
            "zh": "他们自己；她们自己；它们自己",
            "ipa": "ðəmˈselvz",
            "pos": "代词",
            "en": "The children dressed themselves quickly.",
            "cn": "孩子们很快自己穿好了衣服。",
            "syl": "them·selves"
          },
          {
            "w": "theatre",
            "zh": "剧院",
            "ipa": "ˈθɪətə(r)",
            "pos": "名词",
            "en": "We watched a play at the theatre.",
            "cn": "我们在剧院看了一场戏。",
            "syl": "the·a·tre"
          },
          {
            "w": "go fishing",
            "zh": "去钓鱼",
            "ipa": "ɡəʊ ˈfɪʃɪŋ",
            "pos": "动词短语",
            "en": "My dad likes to go fishing on Sundays.",
            "cn": "我爸爸喜欢周日去钓鱼。",
            "syl": ""
          },
          {
            "w": "enjoy oneself",
            "zh": "玩得愉快；得到乐趣",
            "ipa": "ɪnˈdʒɔɪ wʌnˈself",
            "pos": "动词短语",
            "en": "Did you enjoy yourself at the party?",
            "cn": "你在聚会上玩得开心吗？",
            "syl": ""
          },
          {
            "w": "get in",
            "zh": "收割",
            "ipa": "ɡet ɪn",
            "pos": "动词短语",
            "en": "Farmers get in the rice in autumn.",
            "cn": "农民在秋天收割水稻。",
            "syl": ""
          }
        ]
      },
      {
        "no": 2,
        "title": "Changes in our lives",
        "cn": "我们生活的变化",
        "words": [
          {
            "w": "life",
            "zh": "生活",
            "ipa": "laɪf",
            "pos": "名词",
            "en": "Life in the village is changing fast.",
            "cn": "村里的生活变化很快。",
            "syl": ""
          },
          {
            "w": "writer",
            "zh": "作家",
            "ipa": "ˈraɪtə(r)",
            "pos": "名词",
            "en": "Lu Xun is a famous Chinese writer.",
            "cn": "鲁迅是著名的中国作家。",
            "syl": "wri·ter"
          },
          {
            "w": "photographer",
            "zh": "摄影师",
            "ipa": "fəˈtɒɡrəfə(r)",
            "pos": "名词",
            "en": "The photographer took many beautiful pictures.",
            "cn": "摄影师拍了许多漂亮的照片。",
            "syl": "pho·tog·ra·pher"
          },
          {
            "w": "film",
            "zh": "胶卷",
            "ipa": "fɪlm",
            "pos": "名词",
            "en": "We put the film in the camera.",
            "cn": "我们把胶卷装进相机。",
            "syl": ""
          },
          {
            "w": "digital",
            "zh": "数码的",
            "ipa": "ˈdɪdʒɪtl",
            "pos": "形容词",
            "en": "I took a digital photo of the bird.",
            "cn": "我给那只鸟拍了张数码照片。",
            "syl": "di·gi·tal"
          },
          {
            "w": "street cleaner",
            "zh": "环卫工人",
            "ipa": "striːt ˈkliːnə(r)",
            "pos": "名词短语",
            "en": "The street cleaner gets up early every day.",
            "cn": "环卫工人每天很早起床。",
            "syl": ""
          },
          {
            "w": "sweep",
            "zh": "扫地",
            "ipa": "swiːp",
            "pos": "动词",
            "en": "She sweeps the floor every morning.",
            "cn": "她每天早上扫地。",
            "syl": ""
          },
          {
            "w": "broom",
            "zh": "扫帚",
            "ipa": "bruːm",
            "pos": "名词",
            "en": "The broom is under the door.",
            "cn": "扫帚在门下面。",
            "syl": ""
          },
          {
            "w": "drive",
            "zh": "驾驶",
            "ipa": "draɪv",
            "pos": "动词",
            "en": "My father drives to work every day.",
            "cn": "我爸爸每天开车上班。",
            "syl": ""
          },
          {
            "w": "street sweeper",
            "zh": "扫地车",
            "ipa": "striːt ˈswiːpə(r)",
            "pos": "名词短语",
            "en": "The street sweeper cleans the road.",
            "cn": "扫地车在清洁马路。",
            "syl": ""
          },
          {
            "w": "wife",
            "zh": "妻子",
            "ipa": "waɪf",
            "pos": "名词",
            "en": "His wife is a kind teacher.",
            "cn": "他的妻子是位善良的老师。",
            "syl": ""
          },
          {
            "w": "poor",
            "zh": "贫穷的；差的；次的",
            "ipa": "pɔː(r)",
            "pos": "形容词",
            "en": "He helps poor children in the village.",
            "cn": "他帮助村里的贫困儿童。",
            "syl": ""
          },
          {
            "w": "fairy",
            "zh": "仙子；小精灵",
            "ipa": "ˈfeəri",
            "pos": "名词",
            "en": "The little fairy has magic wings.",
            "cn": "小仙子有魔法翅膀。",
            "syl": "fai·ry"
          },
          {
            "w": "wish",
            "zh": "愿望；祝愿",
            "ipa": "wɪʃ",
            "pos": "名词/动词",
            "en": "I make a wish on my birthday.",
            "cn": "我生日的时候许愿。",
            "syl": ""
          },
          {
            "w": "by hand",
            "zh": "用手",
            "ipa": "baɪ hænd",
            "pos": "介词短语",
            "en": "These shoes are made by hand.",
            "cn": "这些鞋是手工做的。",
            "syl": ""
          },
          {
            "w": "right away",
            "zh": "立即；马上",
            "ipa": "raɪt əˈweɪ",
            "pos": "副词短语",
            "en": "I will do my homework right away.",
            "cn": "我马上去做作业。",
            "syl": ""
          },
          {
            "w": "in a short time",
            "zh": "很快",
            "ipa": "ɪn ə ʃɔːt taɪm",
            "pos": "介词短语",
            "en": "In a short time, he finished the puzzle.",
            "cn": "很快，他就拼完了拼图。",
            "syl": ""
          }
        ]
      },
      {
        "no": 3,
        "title": "Our school in the future",
        "cn": "未来的学校",
        "words": [
          {
            "w": "carry",
            "zh": "背；提；拿",
            "ipa": "ˈkæri",
            "pos": "动词",
            "en": "Let me carry the heavy bag for you.",
            "cn": "让我帮你提这个重包。",
            "syl": "car·ry"
          },
          {
            "w": "online",
            "zh": "在线地；在线的",
            "ipa": "ˌɒnˈlaɪn",
            "pos": "形容词/副词",
            "en": "We can buy books online now.",
            "cn": "现在我们可以在网上买书。",
            "syl": "on·line"
          },
          {
            "w": "head teacher",
            "zh": "校长",
            "ipa": "ˌhed ˈtiːtʃə(r)",
            "pos": "名词短语",
            "en": "Our head teacher is strict but kind.",
            "cn": "我们校长很严格但很和蔼。",
            "syl": ""
          },
          {
            "w": "PS",
            "zh": "附言（用于信末）",
            "ipa": "ˌpiː ˈes",
            "pos": "名词",
            "en": "I wrote a PS at the end of my letter.",
            "cn": "我在信末写了一句附言。",
            "syl": ""
          },
          {
            "w": "mountain",
            "zh": "山；山脉",
            "ipa": "ˈmaʊntən",
            "pos": "名词",
            "en": "We climbed the mountain last weekend.",
            "cn": "上周末我们爬了山。",
            "syl": "moun·tain"
          },
          {
            "w": "even",
            "zh": "甚至",
            "ipa": "ˈiːvn",
            "pos": "副词",
            "en": "Even a child can do it easily.",
            "cn": "甚至小孩子也能轻松做到。",
            "syl": "e·ven"
          },
          {
            "w": "space",
            "zh": "太空",
            "ipa": "speɪs",
            "pos": "名词",
            "en": "Humans have traveled into space before.",
            "cn": "人类曾经进入过太空。",
            "syl": ""
          },
          {
            "w": "dinosaur",
            "zh": "恐龙",
            "ipa": "ˈdaɪnəsɔː(r)",
            "pos": "名词",
            "en": "Some dinosaurs were as big as buses.",
            "cn": "有些恐龙像公交车那么大。",
            "syl": "di·no·saur"
          },
          {
            "w": "a piece of",
            "zh": "一张；一片",
            "ipa": "ə piːs ɒv",
            "pos": "短语",
            "en": "Please give me a piece of paper.",
            "cn": "请给我一张纸。",
            "syl": ""
          },
          {
            "w": "have a picnic",
            "zh": "去野餐",
            "ipa": "hæv ə ˈpɪknɪk",
            "pos": "动词短语",
            "en": "We will have a picnic by the lake.",
            "cn": "我们要在湖边野餐。",
            "syl": ""
          },
          {
            "w": "better and better",
            "zh": "越来越好",
            "ipa": "ˈbetə(r) ənd ˈbetə(r)",
            "pos": "短语",
            "en": "Your English is getting better and better.",
            "cn": "你的英语越来越好了。",
            "syl": ""
          }
        ]
      },
      {
        "no": 4,
        "title": "Art",
        "cn": "艺术",
        "words": [
          {
            "w": "oil",
            "zh": "油",
            "ipa": "ɔɪl",
            "pos": "名词",
            "en": "The painter works with oil colors.",
            "cn": "这位画家用油画颜料作画。",
            "syl": ""
          },
          {
            "w": "oil painting",
            "zh": "油画",
            "ipa": "ˈɔɪl ˈpeɪntɪŋ",
            "pos": "名词短语",
            "en": "This oil painting is very famous.",
            "cn": "这幅油画很有名。",
            "syl": ""
          },
          {
            "w": "powerful",
            "zh": "强有力的；力量大的",
            "ipa": "ˈpaʊəfl",
            "pos": "形容词",
            "en": "The artist drew strong, powerful lines.",
            "cn": "这位艺术家画出的线条刚劲有力。",
            "syl": "pow·er·ful"
          },
          {
            "w": "ink",
            "zh": "墨水；墨汁",
            "ipa": "ɪŋk",
            "pos": "名词",
            "en": "Chinese ink smells a little strange.",
            "cn": "中国墨水闻起来有点怪。",
            "syl": ""
          },
          {
            "w": "Chinese ink painting",
            "zh": "中国水墨画",
            "ipa": "ˌtʃaɪˈniːz ɪŋk ˈpeɪntɪŋ",
            "pos": "名词短语",
            "en": "Chinese ink painting uses ink and water.",
            "cn": "中国水墨画用墨和水来画。",
            "syl": ""
          },
          {
            "w": "brush",
            "zh": "画笔；刷子",
            "ipa": "brʌʃ",
            "pos": "名词",
            "en": "He painted the flowers with a brush.",
            "cn": "他用画笔描绘花朵。",
            "syl": ""
          },
          {
            "w": "paints",
            "zh": "绘画颜料",
            "ipa": "peɪnts",
            "pos": "名词",
            "en": "She bought some new paints for class.",
            "cn": "她为上课买了一些新颜料。",
            "syl": ""
          },
          {
            "w": "artist",
            "zh": "艺术家；尤指（画家）",
            "ipa": "ˈɑːtɪst",
            "pos": "名词",
            "en": "The artist is painting a big horse.",
            "cn": "那位艺术家正在画一匹大马。",
            "syl": "ar·tist"
          },
          {
            "w": "unhappy",
            "zh": "不高兴的",
            "ipa": "ʌnˈhæpi",
            "pos": "形容词",
            "en": "He was unhappy about the broken cup.",
            "cn": "他对打碎的杯子不高兴。",
            "syl": "un·hap·py"
          },
          {
            "w": "carefully",
            "zh": "仔细地",
            "ipa": "ˈkeəfəlɪ",
            "pos": "副词",
            "en": "Please copy the new words carefully.",
            "cn": "请仔细抄写这些生词。",
            "syl": "care·ful·ly"
          },
          {
            "w": "on the left",
            "zh": "在左边",
            "ipa": "ɒn ðə left",
            "pos": "介词短语",
            "en": "The bank is on the left of the school.",
            "cn": "银行在学校的左边。",
            "syl": ""
          },
          {
            "w": "on the right",
            "zh": "在右边",
            "ipa": "ɒn ðə raɪt",
            "pos": "介词短语",
            "en": "The library is on the right of the gate.",
            "cn": "图书馆在大门的右边。",
            "syl": ""
          },
          {
            "w": "all the time",
            "zh": "一直；始终",
            "ipa": "ɔːl ðə taɪm",
            "pos": "副词短语",
            "en": "She smiles all the time.",
            "cn": "她总是面带微笑。",
            "syl": ""
          }
        ]
      },
      {
        "no": 5,
        "title": "Crafts",
        "cn": "手工工艺",
        "words": [
          {
            "w": "craft",
            "zh": "手艺；工艺",
            "ipa": "krɑːft",
            "pos": "名词",
            "en": "Paper cutting is a traditional craft.",
            "cn": "剪纸是一种传统工艺。",
            "syl": ""
          },
          {
            "w": "crown",
            "zh": "王冠；皇冠",
            "ipa": "kraʊn",
            "pos": "名词",
            "en": "The king wore a golden crown.",
            "cn": "国王戴着一顶金王冠。",
            "syl": ""
          },
          {
            "w": "scissors",
            "zh": "剪刀",
            "ipa": "ˈsɪzəz",
            "pos": "名词",
            "en": "Cut the paper with these scissors.",
            "cn": "用这些剪刀剪纸。",
            "syl": "scis·sors"
          },
          {
            "w": "tape",
            "zh": "胶带",
            "ipa": "teɪp",
            "pos": "名词",
            "en": "Stick the pictures together with some tape.",
            "cn": "用胶带把图片粘在一起。",
            "syl": ""
          },
          {
            "w": "glue",
            "zh": "胶水",
            "ipa": "ɡluː",
            "pos": "名词",
            "en": "The glue is on that desk.",
            "cn": "胶水在那张桌子上。",
            "syl": ""
          },
          {
            "w": "saw",
            "zh": "锯",
            "ipa": "sɔː",
            "pos": "名词",
            "en": "He cut the wood with a saw.",
            "cn": "他用锯子锯木头。",
            "syl": ""
          },
          {
            "w": "craftsman",
            "zh": "工匠；手艺人（复数craftsmen）",
            "ipa": "ˈkrɑːftsmən",
            "pos": "名词",
            "en": "The craftsman made a wooden bird.",
            "cn": "工匠做了一只木鸟。",
            "syl": "crafts·man"
          },
          {
            "w": "tool",
            "zh": "工具",
            "ipa": "tuːl",
            "pos": "名词",
            "en": "A hammer is a useful tool.",
            "cn": "锤子是有用的工具。",
            "syl": ""
          },
          {
            "w": "easily",
            "zh": "容易地",
            "ipa": "ˈiːzəli",
            "pos": "副词",
            "en": "You can make it easily at home.",
            "cn": "你在家就能轻松做出来。",
            "syl": "ea·si·ly"
          },
          {
            "w": "himself",
            "zh": "他自己",
            "ipa": "hɪmˈself",
            "pos": "代词",
            "en": "The boy made the model all by himself.",
            "cn": "这个男孩完全自己做了模型。",
            "syl": "him·self"
          },
          {
            "w": "still",
            "zh": "仍然",
            "ipa": "stɪl",
            "pos": "副词",
            "en": "The old clock still works well.",
            "cn": "这个旧钟仍然走得很准。",
            "syl": ""
          },
          {
            "w": "model house",
            "zh": "房子模型",
            "ipa": "ˈmɒdl haʊs",
            "pos": "名词短语",
            "en": "He built a model house from boxes.",
            "cn": "他用盒子做了一个房子模型。",
            "syl": ""
          },
          {
            "w": "a long time ago",
            "zh": "很久以前",
            "ipa": "ə lɒŋ taɪm əˈɡəʊ",
            "pos": "介词短语",
            "en": "A long time ago, people made things by hand.",
            "cn": "很久以前，人们都是手工做事。",
            "syl": ""
          },
          {
            "w": "at work",
            "zh": "忙着（做事情）",
            "ipa": "æt wɜːk",
            "pos": "介词短语",
            "en": "My mother is at work in the kitchen.",
            "cn": "我妈妈正在厨房里忙活。",
            "syl": ""
          },
          {
            "w": "say to oneself",
            "zh": "自言自语",
            "ipa": "seɪ tu wʌnˈself",
            "pos": "动词短语",
            "en": "He says to himself before the test.",
            "cn": "他考试前会自言自语。",
            "syl": ""
          }
        ]
      },
      {
        "no": 6,
        "title": "PE lessons",
        "cn": "体育课",
        "words": [
          {
            "w": "long race",
            "zh": "长跑",
            "ipa": "lɒŋ reɪs",
            "pos": "名词短语",
            "en": "She won the long race at school.",
            "cn": "她在校运会上赢得了长跑。",
            "syl": ""
          },
          {
            "w": "short race",
            "zh": "短跑",
            "ipa": "ʃɔːt reɪs",
            "pos": "名词短语",
            "en": "He runs fast in the short race.",
            "cn": "他在短跑中跑得很快。",
            "syl": ""
          },
          {
            "w": "win",
            "zh": "获胜；赢",
            "ipa": "wɪn",
            "pos": "动词",
            "en": "Our class hopes to win the game.",
            "cn": "我们班希望赢得这场比赛。",
            "syl": ""
          },
          {
            "w": "long jump",
            "zh": "跳远",
            "ipa": "lɒŋ dʒʌmp",
            "pos": "名词短语",
            "en": "In the long jump, he jumped very far.",
            "cn": "跳远项目中他跳得非常远。",
            "syl": ""
          },
          {
            "w": "high jump",
            "zh": "跳高",
            "ipa": "haɪ dʒʌmp",
            "pos": "名词短语",
            "en": "She is the best at the high jump.",
            "cn": "她是跳高项目中最好的。",
            "syl": ""
          },
          {
            "w": "swimsuit",
            "zh": "（尤指女式的）游泳衣",
            "ipa": "ˈswɪmsuːt",
            "pos": "名词",
            "en": "Don't forget your swimsuit for PE class.",
            "cn": "上体育课别忘了带游泳衣。",
            "syl": "swim·suit"
          },
          {
            "w": "swimming cap",
            "zh": "游泳帽",
            "ipa": "ˈswɪmɪŋ kæp",
            "pos": "名词短语",
            "en": "Wear a swimming cap in the pool.",
            "cn": "在泳池里要戴游泳帽。",
            "syl": ""
          },
          {
            "w": "swimming pool",
            "zh": "游泳池",
            "ipa": "ˈswɪmɪŋ puːl",
            "pos": "名词短语",
            "en": "The swimming pool is very clean today.",
            "cn": "今天游泳池很干净。",
            "syl": ""
          },
          {
            "w": "warm-up",
            "zh": "准备活动；热身练习",
            "ipa": "ˈwɔːm ʌp",
            "pos": "名词",
            "en": "Do a warm-up before you run.",
            "cn": "跑步前先做热身运动。",
            "syl": "warm·up"
          },
          {
            "w": "fit",
            "zh": "健壮的",
            "ipa": "fɪt",
            "pos": "形容词",
            "en": "We run every day to stay fit.",
            "cn": "我们每天跑步来保持健壮。",
            "syl": ""
          },
          {
            "w": "swimming goggles",
            "zh": "游泳镜",
            "ipa": "ˈswɪmɪŋ ˈɡɒɡlz",
            "pos": "名词短语",
            "en": "My swimming goggles are on the table.",
            "cn": "我的游泳镜在桌子上。",
            "syl": ""
          }
        ]
      },
      {
        "no": 7,
        "title": "Helping others",
        "cn": "帮助他人",
        "words": [
          {
            "w": "bell",
            "zh": "铃铛",
            "ipa": "bel",
            "pos": "名词",
            "en": "The bell rings at eight o'clock.",
            "cn": "铃铛八点钟响。",
            "syl": ""
          },
          {
            "w": "neck",
            "zh": "脖子",
            "ipa": "nek",
            "pos": "名词",
            "en": "The giraffe has a very long neck.",
            "cn": "长颈鹿有一条长长的脖子。",
            "syl": ""
          },
          {
            "w": "ago",
            "zh": "以前",
            "ipa": "əˈɡəʊ",
            "pos": "副词",
            "en": "I met him two days ago.",
            "cn": "我两天以前见过他。",
            "syl": "a·go"
          },
          {
            "w": "gatekeeper",
            "zh": "门卫",
            "ipa": "ˈɡeɪtkiːpə(r)",
            "pos": "名词",
            "en": "The gatekeeper opens the school gate every day.",
            "cn": "门卫每天打开校门。",
            "syl": "gate·keep·er"
          },
          {
            "w": "praise",
            "zh": "赞扬；称赞",
            "ipa": "preɪz",
            "pos": "动词/名词",
            "en": "Our teacher praised Tom for his hard work.",
            "cn": "老师表扬汤姆学习努力。",
            "syl": ""
          },
          {
            "w": "praise…for…",
            "zh": "因……而表扬……",
            "ipa": "preɪz fɔː(r)",
            "pos": "动词短语",
            "en": "The coach praised us for winning the match.",
            "cn": "教练因我们赢了比赛而表扬我们。",
            "syl": ""
          }
        ]
      },
      {
        "no": 8,
        "title": "Reading signs",
        "cn": "读标识",
        "words": [
          {
            "w": "sign",
            "zh": "标识",
            "ipa": "saɪn",
            "pos": "名词",
            "en": "Read the sign before you enter.",
            "cn": "进入之前先看看标识。",
            "syl": ""
          },
          {
            "w": "middle",
            "zh": "中间；中部；中心",
            "ipa": "ˈmɪdl",
            "pos": "名词",
            "en": "A tree stands in the middle of the park.",
            "cn": "公园中间有一棵树。",
            "syl": "mid·dle"
          },
          {
            "w": "special",
            "zh": "特别的",
            "ipa": "ˈspeʃl",
            "pos": "形容词",
            "en": "Today is a special day for us.",
            "cn": "今天对我们来说是特别的日子。",
            "syl": "spe·cial"
          },
          {
            "w": "path",
            "zh": "小路；小径",
            "ipa": "pɑːθ",
            "pos": "名词",
            "en": "A small path leads to the lake.",
            "cn": "一条小路通向湖边。",
            "syl": ""
          },
          {
            "w": "may",
            "zh": "可能；可以",
            "ipa": "meɪ",
            "pos": "助动词",
            "en": "May I use your ruler, please?",
            "cn": "请问我可以用你的尺子吗？",
            "syl": ""
          },
          {
            "w": "lost",
            "zh": "迷路的；迷失的",
            "ipa": "lɒst",
            "pos": "形容词",
            "en": "The lost dog found its way home.",
            "cn": "迷路的狗找到了回家的路。",
            "syl": ""
          },
          {
            "w": "worry",
            "zh": "担心",
            "ipa": "ˈwʌri",
            "pos": "动词",
            "en": "Don't worry about the math test.",
            "cn": "别为数学考试担心。",
            "syl": "wor·ry"
          },
          {
            "w": "follow",
            "zh": "跟随；跟着",
            "ipa": "ˈfɒləʊ",
            "pos": "动词",
            "en": "Follow me to the science lab.",
            "cn": "跟我去科学实验室。",
            "syl": "fol·low"
          },
          {
            "w": "in the middle",
            "zh": "在中间",
            "ipa": "ɪn ðə ˈmɪdl",
            "pos": "介词短语",
            "en": "The table is in the middle of the room.",
            "cn": "桌子在房间中间。",
            "syl": ""
          },
          {
            "w": "look out",
            "zh": "小心；当心",
            "ipa": "lʊk aʊt",
            "pos": "动词短语",
            "en": "Look out! The car is coming!",
            "cn": "小心！车来了！",
            "syl": ""
          },
          {
            "w": "no smoking",
            "zh": "禁止吸烟",
            "ipa": "ˌnəʊ ˈsməʊkɪŋ",
            "pos": "短语",
            "en": "The sign means no smoking here.",
            "cn": "这个标识表示这里禁止吸烟。",
            "syl": ""
          },
          {
            "w": "no swimming",
            "zh": "禁止游泳",
            "ipa": "ˈnəʊ ˈswɪmɪŋ",
            "pos": "短语",
            "en": "Look at the sign: no swimming.",
            "cn": "看这个标识：禁止游泳。",
            "syl": ""
          },
          {
            "w": "get lost",
            "zh": "迷路",
            "ipa": "ɡet lɒst",
            "pos": "动词短语",
            "en": "Don't get lost in the big forest.",
            "cn": "别在大森林里迷路。",
            "syl": ""
          },
          {
            "w": "some time",
            "zh": "一段时间",
            "ipa": "ˈsʌm taɪm",
            "pos": "名词短语",
            "en": "We stayed there for some time.",
            "cn": "我们在那儿待了一段时间。",
            "syl": ""
          },
          {
            "w": "on the way",
            "zh": "在路上",
            "ipa": "ɒn ðə weɪ",
            "pos": "介词短语",
            "en": "I met an old friend on the way.",
            "cn": "我在路上遇到了一位老朋友。",
            "syl": ""
          }
        ]
      },
      {
        "no": 9,
        "title": "Reusing things",
        "cn": "重复利用物品",
        "words": [
          {
            "w": "reuse",
            "zh": "重新利用",
            "ipa": "ˌriːˈjuːz",
            "pos": "动词",
            "en": "We can reuse old boxes for toys.",
            "cn": "旧盒子可以用来装玩具。",
            "syl": "re·use"
          },
          {
            "w": "can",
            "zh": "金属罐",
            "ipa": "kæn",
            "pos": "名词",
            "en": "She made a lamp from an old can.",
            "cn": "她用旧金属罐做了一盏灯。",
            "syl": ""
          },
          {
            "w": "rubber",
            "zh": "橡皮",
            "ipa": "ˈrʌbə(r)",
            "pos": "名词",
            "en": "Where is my rubber? I can't find it.",
            "cn": "我的橡皮在哪儿？我找不到了。",
            "syl": "rub·ber"
          },
          {
            "w": "vase",
            "zh": "花瓶",
            "ipa": "vɑːz",
            "pos": "名词",
            "en": "There are some flowers in the vase.",
            "cn": "花瓶里插着一些花。",
            "syl": ""
          },
          {
            "w": "pen holder",
            "zh": "笔筒",
            "ipa": "pen ˈhəʊldə(r)",
            "pos": "名词短语",
            "en": "A tin can can be a pen holder.",
            "cn": "金属罐可以当笔筒。",
            "syl": ""
          },
          {
            "w": "envelope",
            "zh": "信封",
            "ipa": "ˈenvələʊp",
            "pos": "名词",
            "en": "Put the letter in the envelope.",
            "cn": "把信放进信封里。",
            "syl": "en·ve·lope"
          },
          {
            "w": "plastic",
            "zh": "塑料制的；塑料的",
            "ipa": "ˈplæstɪk",
            "pos": "形容词/名词",
            "en": "This bag is made of plastic.",
            "cn": "这个袋子是塑料做的。",
            "syl": "plas·tic"
          },
          {
            "w": "rubbish bin",
            "zh": "垃圾桶",
            "ipa": "ˈrʌbɪʃ bɪn",
            "pos": "名词短语",
            "en": "Put the waste in the rubbish bin.",
            "cn": "把垃圾放进垃圾桶。",
            "syl": ""
          },
          {
            "w": "truck",
            "zh": "卡车",
            "ipa": "trʌk",
            "pos": "名词",
            "en": "A big truck is parked outside.",
            "cn": "一辆大卡车停在外面。",
            "syl": ""
          },
          {
            "w": "piece",
            "zh": "碎片；碎块",
            "ipa": "piːs",
            "pos": "名词",
            "en": "Give me a piece of chalk.",
            "cn": "给我一块粉笔。",
            "syl": ""
          },
          {
            "w": "cloth",
            "zh": "布；布料",
            "ipa": "klɒθ",
            "pos": "名词",
            "en": "Wipe the desk with a wet cloth.",
            "cn": "用湿布擦桌子。",
            "syl": ""
          },
          {
            "w": "throw away",
            "zh": "扔掉",
            "ipa": "θrəʊ əˈweɪ",
            "pos": "动词短语",
            "en": "Don't throw away these old books.",
            "cn": "别扔掉这些旧书。",
            "syl": ""
          }
        ]
      },
      {
        "no": 10,
        "title": "Great storybooks",
        "cn": "伟大的故事书",
        "words": [
          {
            "w": "fairy tale",
            "zh": "童话（故事）",
            "ipa": "ˈfeəri teɪl",
            "pos": "名词短语",
            "en": "The girl read a funny fairy tale.",
            "cn": "女孩读了一个有趣的童话。",
            "syl": ""
          },
          {
            "w": "adult",
            "zh": "成年人",
            "ipa": "ˈædʌlt",
            "pos": "名词",
            "en": "Only adults can watch this film.",
            "cn": "只有成年人才能看这部电影。",
            "syl": "a·dult"
          },
          {
            "w": "well-known",
            "zh": "众所周知的；著名的",
            "ipa": "ˌwelˈnəʊn",
            "pos": "形容词",
            "en": "He is a well-known writer.",
            "cn": "他是一位著名的作家。",
            "syl": "well·known"
          },
          {
            "w": "stronger",
            "zh": "更强大的",
            "ipa": "ˈstrɒŋɡə(r)",
            "pos": "形容词",
            "en": "Iron is stronger than wood.",
            "cn": "铁比木头更结实。",
            "syl": "strong·er"
          },
          {
            "w": "than",
            "zh": "比",
            "ipa": "ðæn",
            "pos": "连词",
            "en": "She runs faster than me.",
            "cn": "她跑得比我快。",
            "syl": ""
          },
          {
            "w": "scarf",
            "zh": "围巾（复数scarves或scarfs）",
            "ipa": "skɑːf",
            "pos": "名词",
            "en": "Mom wore a red scarf yesterday.",
            "cn": "妈妈昨天戴了一条红围巾。",
            "syl": ""
          },
          {
            "w": "blow off",
            "zh": "吹掉",
            "ipa": "bləʊ ɒf",
            "pos": "动词短语",
            "en": "The wind blew off my hat.",
            "cn": "风把我帽子吹掉了。",
            "syl": ""
          },
          {
            "w": "take off",
            "zh": "脱掉",
            "ipa": "ˈteɪk ɒf",
            "pos": "动词短语",
            "en": "Take off your shoes before you enter.",
            "cn": "进门前把鞋脱掉。",
            "syl": ""
          }
        ]
      },
      {
        "no": 11,
        "title": "Western festivals",
        "cn": "西方节日",
        "words": [
          {
            "w": "Western",
            "zh": "西方的",
            "ipa": "ˈwestən",
            "pos": "形容词",
            "en": "Thanksgiving is a Western festival.",
            "cn": "感恩节是西方的节日。",
            "syl": "West·ern"
          },
          {
            "w": "turkey",
            "zh": "火鸡",
            "ipa": "ˈtɜːki",
            "pos": "名词",
            "en": "We ate a big turkey at Christmas.",
            "cn": "我们圣诞节吃了一只大火鸡。",
            "syl": "tur·key"
          },
          {
            "w": "bright",
            "zh": "明亮的；鲜艳的",
            "ipa": "braɪt",
            "pos": "形容词",
            "en": "The moon is very bright tonight.",
            "cn": "今晚月亮非常明亮。",
            "syl": ""
          },
          {
            "w": "laugh at",
            "zh": "嘲笑",
            "ipa": "lɑːf æt",
            "pos": "动词短语",
            "en": "We should not laugh at others.",
            "cn": "我们不应该嘲笑别人。",
            "syl": ""
          },
          {
            "w": "jack-o'-lantern",
            "zh": "南瓜灯",
            "ipa": "ˌdʒæk ə ˈlæntən",
            "pos": "名词",
            "en": "A jack-o'-lantern sits on the porch.",
            "cn": "一个南瓜灯放在门廊上。",
            "syl": ""
          }
        ]
      },
      {
        "no": 12,
        "title": "The five peas",
        "cn": "五颗豌豆",
        "words": [
          {
            "w": "pea",
            "zh": "豌豆",
            "ipa": "piː",
            "pos": "名词",
            "en": "The little pea grew into a plant.",
            "cn": "小豌豆长成了一株植物。",
            "syl": ""
          },
          {
            "w": "pod",
            "zh": "豆荚",
            "ipa": "pɒd",
            "pos": "名词",
            "en": "Five peas lived in one pod.",
            "cn": "五颗豌豆住在一个豆荚里。",
            "syl": ""
          },
          {
            "w": "forever",
            "zh": "永远",
            "ipa": "fəˈrevə(r)",
            "pos": "副词",
            "en": "Friends will stay in my heart forever.",
            "cn": "朋友们会永远留在我心里。",
            "syl": "fore·ver"
          },
          {
            "w": "bigger",
            "zh": "更大的",
            "ipa": "ˈbɪɡə(r)",
            "pos": "形容词",
            "en": "My room is bigger than yours.",
            "cn": "我的房间比你的大。",
            "syl": "big·ger"
          },
          {
            "w": "excited",
            "zh": "兴奋的",
            "ipa": "ɪkˈsaɪtɪd",
            "pos": "形容词",
            "en": "The kids were excited about the trip.",
            "cn": "孩子们对这次旅行很兴奋。",
            "syl": "ex·cit·ed"
          },
          {
            "w": "bullet",
            "zh": "子弹",
            "ipa": "ˈbʊlɪt",
            "pos": "名词",
            "en": "A bullet came and hit the roof.",
            "cn": "一颗子弹射来打中了屋顶。",
            "syl": "bul·let"
          },
          {
            "w": "lazy",
            "zh": "懒惰的",
            "ipa": "ˈleɪzi",
            "pos": "形容词",
            "en": "The lazy pea did nothing all day.",
            "cn": "懒惰的豌豆整天什么也不做。",
            "syl": "la·zy"
          },
          {
            "w": "roof",
            "zh": "屋顶",
            "ipa": "ruːf",
            "pos": "名词",
            "en": "The cat is sleeping on the roof.",
            "cn": "猫在屋顶上睡觉。",
            "syl": ""
          },
          {
            "w": "yard",
            "zh": "院子",
            "ipa": "jɑːd",
            "pos": "名词",
            "en": "We play ball games in the yard.",
            "cn": "我们在院子里打球。",
            "syl": ""
          },
          {
            "w": "hit",
            "zh": "碰撞；撞击",
            "ipa": "hɪt",
            "pos": "动词",
            "en": "The ball hit the window just now.",
            "cn": "球刚才撞到了窗户。",
            "syl": ""
          },
          {
            "w": "see the world",
            "zh": "见世面",
            "ipa": "siː ðə wɜːld",
            "pos": "动词短语",
            "en": "He wants to see the world one day.",
            "cn": "他希望有一天能出去见世面。",
            "syl": ""
          },
          {
            "w": "one by one",
            "zh": "一个接一个地",
            "ipa": "wʌn baɪ wʌn",
            "pos": "副词短语",
            "en": "The students left the classroom one by one.",
            "cn": "学生们一个接一个离开教室。",
            "syl": ""
          },
          {
            "w": "look out of",
            "zh": "往外看",
            "ipa": "lʊk aʊt ɒv",
            "pos": "动词短语",
            "en": "She looked out of the window.",
            "cn": "她朝窗外看。",
            "syl": ""
          }
        ]
      }
    ]
  }
];
