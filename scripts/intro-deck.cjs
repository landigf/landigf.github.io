// The same 1280 × 720 composition is rendered as DOM, print pages and Office shapes.
const {story,src,photos,links} = require('./intro-content.cjs');
const paper='#F1F0EC', black='#15181B', blue='#2146D5', yellow='#FFE670', white='#FFFCF5';
const txt=(text,x,y,w,h,size,color=black,more={})=>({type:'text',text,x,y,w,h,size,color,...more});
const big=(text,x,y,w,size,color=black,more={})=>txt(text,x,y,w,Math.ceil(1.28*size),size,color,
  {font:'Arial Black',line:1.1*size,tracking:-.048*size,...more});
const pen=(text,x,y,w,h,size=36,color=blue,rotate=-4)=>txt(text,x,y,w,h,size,color,{font:'Bradley Hand',rotate});
const img=(key,x=0,y=0,w=1280,h=720,more={})=>({type:'image',src:src(key),alt:photos[key],name:key,x,y,w,h,...more});
const rect=(x,y,w,h,color,opacity=1)=>({type:'rect',x,y,w,h,color,opacity});
const chapter=(id,bg,elements,notes,title=story[id]?.title)=>({id,bg,elements,notes:notes.join('\n\n'),title});
const {hi,songs,cat,hack,drinks,club,outside,calls,company,london,food,sunset}=story;
const [a,b]=songs.tracks;

module.exports = [
  chapter('hi',blue,[
    img('stegosaurus',0,0,1280,633,{fy:.4}),
    rect(0,0,1280,633,black,.23),
    big(hi.title,36,0,1210,251,white,{align:'center'}),
    pen(hi.me,310,501,132,66,42,yellow,-7),
    pen(hi.dino+'\n'+hi.species,818,436,441,127,35,yellow,4),
    txt(hi.now,50,657,1180,44,27,white,{bold:true})
  ],[hi.name,hi.species,hi.now,hi.next]),

  chapter('songs',paper,[
    img('mornings',590,0,690,720,{fx:.665}),
    big(songs.title,41,56,540,105),
    ...[a,b].flatMap((t,i)=>[
      pen(t.memory || t.label,63,229+i*211,486,61,34),
      txt(t.title,60,287+i*211,535,68,51,black,{bold:true,tracking:-2,href:t.url}),
      txt(t.artist,63,352+i*211,460,52,30)
    ])
  ],[songs.body,...songs.tracks.map(t=>t.url)]),

  chapter('cat',black,[
    img('briciola',510,0,770,720,{fy:.55}),
    big(cat.title,38,68,510,113,white),
    pen(cat.meaning,59,241,425,96,41,yellow),
    txt(cat.body,60,423,415,245,36,white,{line:45})
  ],[cat.meaning,cat.body,cat.pets,cat.hamster]),

  chapter('hack',black,[
    img('camera',0,0,605,720,{fy:.63}),
    txt(hack.context,634,78,590,47,25,yellow,{bold:true,href:links.start}),
    big(hack.title,623,120,642,121,white),
    txt(hack.win,636,296,553,110,37,white,{bold:true}),
    txt(hack.internship.replace(' at Chain','\nat Chain'),636,423,565,145,32,white),
    pen(hack.team,632,582,585,74,36,yellow)
  ],[hack.intro,hack.bio,hack.internship,hack.aside,links.start]),

  chapter('drinks',paper,[
    img('aperitivo',0,0,1280,575,{fy:.45}),
    rect(0,0,1280,575,black,.14),
    big(drinks.title,38,5,1180,145,white),
    img('lead-the-future',38,590,212,113,{fit:'contain',href:links.ltf}),
    txt(drinks.body,297,609,926,100,30,black,{line:37})
  ],[drinks.body]),

  chapter('club',blue,[
    img('china',0,0,758,592,{fx:.55}),img('street',771,0,509,592),
    rect(0,0,1280,592,black,.31),
    txt(club.role,45,33,980,52,26,white,{bold:true,href:links.club}),
    big(club.title,32,61,840,160,white),
    rect(0,592,1280,128,blue),
    txt(club.places,46,615,358,97,31,white,{bold:true}),
    pen(club.florence.replace(' Then','\nThen'),446,612,804,105,32,yellow,-1)
  ],[club.body,club.florence]),

  chapter('outside',paper,[
    img('wall',652,0,628,720,{fy:.81}),
    big(outside.title,43,44,620,118),
    txt(outside.trees,54,216,525,127,34,black,{bold:true}),
    txt(outside.rule.replace(' during','\nduring'),54,370,542,94,31,blue,{bold:true,href:links.rule}),
    txt(outside.beach,54,467,515,137,28),
    pen(outside.plane.replace(' The','\nThe'),56,598,545,105,29)
  ],[outside.trees,outside.solo,outside.rule,outside.beach,outside.plane,links.travel]),

  chapter('calls',blue,[
    txt(calls.body,57,58,836,150,40,white,{line:48}),
    big(calls.title,39,201,1220,165,white,{href:links.med}),
    pen(calls.result,338,407,901,110,40,yellow,-3),
    txt(calls.prompt,61,565,948,122,32,white,{line:40})
  ],[calls.body,calls.result,calls.prompt,links.med]),

  chapter('company',paper,[
    img('terrace',0,0,565,720,{fx:.42}),
    big(company.title,596,46,665,75),
    txt(company.book.replace(' The Unfair','\nThe Unfair'),606,191,590,115,40,black,{bold:true,href:links.mentoring}),
    txt(company.mine,606,343,580,149,32,black,{line:39}),
    txt(company.podcast.replace(' CEO of','\nCEO of'),606,531,560,90,28,blue,{bold:true,href:links.podcast}),
    pen(company.films,606,614,564,68,36)
  ],[hack.studies,company.book,company.mine,company.listen,company.films]),

  chapter('london',black,[
    txt(london.when,65,58,1150,54,30,white,{bold:true}),
    big(london.title,42,99,1180,227,white),
    pen(london.aside,620,338,628,102,36,yellow,-5),
    txt(london.body,63,449,1140,155,32,white,{line:40}),
    txt(london.work,63,639,1146,52,27,white,{bold:true,href:links.email})
  ],[london.when,london.body,london.aside,london.work]),

  chapter('food',paper,[
    img('pizza',596,0,684,720,{fx:.69}),
    txt(food.heading,51,49,542,55,29,blue,{bold:true}),
    big(food.title,37,80,558,160),
    txt(food.pizza,55,296,523,66,42,black,{bold:true,href:links.pizza}),
    pen(food.verdict,56,355,480,65),
    txt(food.order,55,441,496,125,29),
    txt(food.gelato,55,554,525,65,38,black,{bold:true,href:links.gelato}),
    pen(food.gelatoVerdict,55,612,450,67)
  ],[food.pizza,food.verdict,food.order,food.gelato,food.gelatoVerdict]),

  chapter('vietri',black,[
    img('vietri'),rect(0,0,1280,720,black,.37),
    big(food.vietri,40,360,1200,131,white),
    pen(food.bench,63,520,1115,101,44,yellow,-2),
    txt(food.credit.join(''),60,666,1100,42,21,white,{href:links.photo})
  ],[food.bench,sunset.body,food.credit.join(''),links.photo,links.licence],food.vietri),

  chapter('sunset',black,[
    img('sunset',0,0,1280,630,{fy:.24}),
    txt(company.quote,56,27,1168,132,47,black,{bold:true,tracking:-1.6,align:'center',line:52}),
    pen(company.by,839,131,386,64,34,black,-4),
    txt(sunset.invite,45,650,709,59,36,white,{bold:true}),
    txt(hi.name,690,639,537,35,24,white,{align:'right',bold:true}),
    txt(links.email.slice(7),690,673,537,38,23,white,{href:links.email,align:'right'})
  ],[company.quote,company.by,sunset.family,sunset.body,sunset.invite])
];
