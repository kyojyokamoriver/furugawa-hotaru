const BIO='https://www.cgr.mlit.go.jp/ootagawa/Bio/aquatic/index134.htm',LED='https://www.city.tenri.nara.jp/kakuka/kankyoukeizaibu/kankyouseisakuka/torikumi/14200.html';
export const CARDS=[
{id:'leaf',name:'葉陰に隠れる',icon:'❧',image:'assets/card-leaf.webp',kind:'クモから隠れる',color:'#8cb823',effect:'8秒間、クモの追跡を止め、クモとの距離を6m広げます。',fact:'ゲンジボタルの成虫は昼間、草や木に潜んで過ごします。隠れる時間と距離、追跡を必ず避ける効果はゲーム用の設定です。',source:BIO,sourceName:'国土交通省・ゲンジボタル'},
{id:'snail',name:'カワニナもぐもぐ',icon:'◉',image:'assets/card-snail.webp',kind:'飛ぶ速さアップ',color:'#207db0',effect:'10秒間、ゲーム内の飛ぶ速さが1.5倍に。仲間も一緒に加速し、クモを引き離します。実際の歩行距離は増えません。',fact:'カワニナはゲンジボタルの幼虫の餌になる巻き貝です。成虫は水以外をほとんど摂取しません。成虫が食べて加速するのはゲームの演出です。',source:BIO,sourceName:'国土交通省・ゲンジボタル'},
{id:'shade',name:'街灯を消す',icon:'☾',image:'assets/card-shade.webp',kind:'自動で仲間を呼ぶ',color:'#f39a13',effect:'10秒間、周りの街灯が消えます。「光る」を押さなくても、近くのメスが自動で仲間になります。',fact:'強い夜間照明は、ホタルの光によるコミュニケーションを乱すことがあります。自動で仲間になる効果や10秒の消灯は、ゲーム用の設定です。',source:LED,sourceName:'天理市・環境基本計画'}
];
export const cardById=id=>CARDS.find(c=>c.id===id);
export const PICKUP_METERS=Array.from({length:14},(_,i)=>100+i*150);
export const pickupCard=index=>['leaf','snail','shade'][index%3];
