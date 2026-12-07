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
,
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
  }
,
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
  }
,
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
  }
,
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
  }
];
