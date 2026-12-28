import { K } from "./kit.js";
const T = {
  title: ["狐猴大王", "Lemur King"], start: ["门口有个小篮子。点一下看看。", "A little basket at the door. Tap it."], callit: ["给它起个名字", "Give it a name"], other: ["换一个", "Another"], ok: ["就叫这个", "That's it"],
  food: ["吃东西", "Food"], train: ["锻炼", "Train"], dress: ["衣柜", "Clothes"], play: ["去玩", "Play"], pk: ["比一比", "Contest"], full: ["肚子", "Tummy"], mood: ["心情", "Mood"],
  str: ["力气", "Strength"], spd: ["速度", "Speed"], agi: ["灵活", "Agility"], all: ["全部", "All"],
  leaf: ["树叶", "Leaves"], fig: ["无花果", "Fig"], banana: ["香蕉", "Banana"], mango: ["芒果", "Mango"], melon: ["西瓜", "Melon"], cake: ["水果蛋糕", "Fruit cake"], free: ["免费", "Free"],
  foodtip: ["点一下，或者拖到它嘴边", "Tap, or drag to its mouth"], stuffed: ["吃饱了", "Full"], poor: ["金币不够，去玩一局吧", "Not enough gold. Play a round!"],
  lift: ["举木头", "Lift a log"], run: ["跑滚筒", "Run the wheel"], swing: ["荡树藤", "Swing"], traintip: ["练一次，长 3 点，会饿一点", "+3 each time, and a little hungrier"], tired: ["饿了，练不动。先吃点东西", "Too hungry. Feed it first"], tapit: ["一下一下点", "Keep tapping"],
  wear: ["穿上", "Put on"], off: ["脱下", "Take off"], buy: ["买", "Buy"], prize: ["打败老狐猴王就能得到", "Beat the Old King to win it"], dresstip: ["点一件，先试穿", "Tap to try on"],
  leap: ["狐猴跳跳", "Lemur Leap"], leapd: ["按住，松手就跳", "Hold, let go, jump"], catch: ["狐猴接水果", "Lemur Catch"], catchd: ["左右滑，用头接", "Slide and catch"], fling: ["狐猴甩尾巴", "Tail Fling"], flingd: ["往后拉，松手飞出去", "Pull back, let go"], best: ["最好", "Best"], none: ["还没玩过", "Not played yet"],
  arm: ["掰手腕", "Arm wrestle"], race: ["赛跑", "Race"], cpu: ["电脑狐猴", "Computer lemur"], next: ["第 {0} 位", "No. {0}"], king: ["你是狐猴大王！", "You are the Lemur King!"], again: ["再来一次", "Again"], nextone: ["下一位", "Next one"], home: ["回家", "Home"], go: ["继续", "Continue"], paused: ["休息一下", "Paused"],
  easy: ["能赢", "Good chance"], even: ["差不多", "Even"], hard: ["它更强", "It's stronger"], cheer: ["点屏幕，给它加油", "Tap to cheer"], win: ["赢了！", "Won!"], lose: ["差一点", "So close"], loset: ["多吃多练，下次再来", "Feed it, train it, come back"], beat: ["打败了{0}", "Beat {0}"], crown: ["得到大王的王冠！", "You won the King's crown!"],
  gift: ["今天的礼物", "Today's gift"], day: ["第 {0} 天", "Day {0}"], take: ["收下", "Take it"], tomorrow: ["明天还有", "Another one tomorrow"], found: ["它捡到的", "It found this"], coins: ["金币", "Gold"],
  t0: ["小狐猴", "Little lemur"], t1: ["大狐猴", "Big lemur"], t2: ["林中好汉", "Forest hero"], t3: ["狐猴大王", "Lemur King"], lv: ["{0} 级", "Lv {0}"], up: ["长大了一点！", "It grew a little!"], sound: ["声音", "Sound"], on: ["开", "On"], offf: ["关", "Off"], lang: ["中文", "English"], rename: ["改名字", "Rename"],
  record: ["新纪录！", "New best!"], got: ["金币 +{0}", "+{0} gold"], tap1: ["摸摸它", "Stroke it"], tap2: ["它饿了，喂它吃个水果", "It's hungry. Give it some fruit"], tap3: ["去玩一局，赚金币", "Play a round, earn gold"], tap4: ["金币够了，去衣柜看看", "Enough gold. Look in the wardrobe"], tap5: ["可以去比一比了", "Ready for a contest"], away: ["你回来啦！", "You're back!"], cheerup: ["加油！", "Go!"], ready: ["预备", "Ready"], gogo: ["开始！", "Go!"], share: ["告诉朋友", "Tell a friend"],
};
export const t = (k, ...a) => { const v = T[k]; let s = v ? v[K.zh ? 0 : 1] : k; a.forEach((x, i) => (s = s.replace("{" + i + "}", x))); return s; };
export const keys = () => Object.keys(T);
