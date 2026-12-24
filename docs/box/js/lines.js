// ===== Реплики: [български, английски]. Записите са в audio/k/<вид><номер>_<език>.mp3; правят се с tools/voices.py =====
const KL={
start:[['Добре дошли край ринга! Залата е пълна, а настроението е страхотно.','Welcome to ringside! The hall is packed and the mood is fantastic.'],['Гонгът удари! Да видим кой ще поведе.','There goes the bell! Let’s see who takes the lead.'],['И започваме! И двата ъгъла изглеждат готови.','And we are off! Both corners look ready.'],['Публиката е на крака, преди да е паднал първият удар!','The crowd is on its feet before the first punch!']],
round2:[['Втори рунд! Сега ще видим кой си е починал добре.','Round two! Now we see who rested well.'],['Връщаме се на ринга. Треньорите имаха какво да кажат.','Back in the ring. The coaches had plenty to say.']],
round3:[['Последен рунд! Всичко се решава сега.','The final round! It all comes down to this.'],['Трети рунд. Кой има повече сили?','Round three. Who has more left in the tank?']],
bigR:[['Какъв удар от червения ъгъл!','What a punch from the red corner!'],['Червеният ъгъл уцели точно в целта!','The red corner lands right on target!'],['Червеният ъгъл натиска! Това се усети.','The red corner is pressing! That one was felt.'],['Прекрасно изпълнение от червения ъгъл.','Beautifully done by the red corner.']],
bigB:[['Какъв удар от синия ъгъл!','What a punch from the blue corner!'],['Синият ъгъл уцели точно в целта!','The blue corner lands right on target!'],['Синият ъгъл отговаря! Това се усети.','The blue corner answers! That one was felt.'],['Прекрасно изпълнение от синия ъгъл.','Beautifully done by the blue corner.']],
upper:[['Ъперкът! Дойде отдолу и никой не го видя.','Uppercut! It came from below and nobody saw it.'],['Този ъперкът беше като по учебник.','That uppercut was straight out of the textbook.']],
body:[['Удар в тялото. Така се взема въздухът на съперника.','A body shot. That takes the wind out of an opponent.'],['Работи по тялото. Умен избор!','Working the body. Smart choice!']],
combo:[['Комбинация! Един, два, три!','Combination! One, two, three!'],['Ударите валят един след друг!','The punches keep coming!'],['Каква серия! Ръцете летят.','What a flurry! Those hands are flying.']],
counter:[['Контраудар! Изчака и наказа грешката.','Counterpunch! Waited, then punished the mistake.'],['Ето това е бокс с глава! Чудесна контра.','Now that is thinking boxing! A wonderful counter.'],['Какъв усет за момента!','What timing!']],
block:[['Ръкавиците са горе. Добра защита.','Gloves up. Good defence.'],['Блокира! Нищо не мина.','Blocked! Nothing got through.'],['Стена! Направо стена!','A wall! An absolute wall!']],
dodge:[['Избегна! Ударът мина през въздуха.','Dodged! That punch hit nothing but air.'],['Какви рефлекси!','What reflexes!'],['Беше там, а сега го няма!','There one moment, gone the next!']],
tiredR:[['Червеният ъгъл се задъхва. Време е за малко почивка.','The red corner is breathing hard. Time for a little rest.'],['Червеният ъгъл хаби много сили. Трябва търпение.','The red corner is burning energy. Patience is needed.']],
tiredB:[['Синият ъгъл се задъхва. Време е за малко почивка.','The blue corner is breathing hard. Time for a little rest.'],['Синият ъгъл хаби много сили. Трябва търпение.','The blue corner is burning energy. Patience is needed.']],
lowR:[['Червеният ъгъл е в беда! Трябва да вдигне ръцете.','The red corner is in trouble! Those hands need to come up.']],
lowB:[['Синият ъгъл е в беда! Трябва да вдигне ръцете.','The blue corner is in trouble! Those hands need to come up.']],
leadR:[['Засега повече точни удари има червеният ъгъл.','So far the red corner has landed more clean punches.'],['Червеният ъгъл води и го знае.','The red corner is ahead and knows it.']],
leadB:[['Засега повече точни удари има синият ъгъл.','So far the blue corner has landed more clean punches.'],['Синият ъгъл води и го знае.','The blue corner is ahead and knows it.']],
even:[['Съвсем равностоен мач! Не бих искал да съм съдия.','A perfectly even match! I would not want to be a judge.'],['Кой води? Честно казано, и аз се чудя.','Who is ahead? Honestly, I am wondering too.']],
quiet:[['Дебнат се. Все едно играят шах с ръкавици.','They are sizing each other up. Like chess with gloves on.'],['Гледайте краката! Добрият бокс започва от тях.','Watch the feet! Good boxing starts there.'],['Малко затишие. Обикновено след него идва буря.','A little calm. There is usually a storm after it.'],['Публиката иска още. Чувате ли я?','The crowd wants more. Can you hear them?'],['Дишането е половината бокс. Другата половина е търпение.','Breathing is half of boxing. The other half is patience.'],['Съдията следи всяко движение.','The referee is watching every move.'],['Добрият боксьор уважава съперника си. Винаги.','A good boxer respects the opponent. Always.'],['Някой в публиката маха толкова силно, че ще излети.','Someone in the crowd is waving so hard they might take off.']],
kd:[['Нокдаун! Залата избухна!','Knockdown! The hall erupts!'],['На платното! Съдията започва да брои.','Down on the canvas! The referee starts the count.'],['Невероятно! Краката не издържаха!','Unbelievable! The legs gave way!'],['Това промени всичко! Нокдаун!','That changes everything! A knockdown!'],['Долу е! Ще успее ли да стане?','Down! Can the boxer get back up?']],
up:[['На крака е! Какъв дух!','Back up! What spirit!'],['Стана! Това сърце не се предава.','Up again! That heart does not quit.'],['Мачът продължава. Аплодисменти за смелостта!','The match goes on. Applause for that courage!']],
back:[['Обрат! Кой би предположил?','A turnaround! Who would have guessed?'],['Мачът се обърна! Ето защо обичаме този спорт.','The match has flipped! This is why we love this sport.']],
ten:[['Последни десет секунди!','Ten seconds left!'],['Времето изтича!','Time is running out!']],
bell:[['Гонг! Време за глътка вода.','The bell! Time for a sip of water.'],['Край на рунда. И двата ъгъла заслужиха почивката.','End of the round. Both corners earned this rest.'],['Гонгът спасява всички ни. И аз имам нужда от въздух.','Saved by the bell, all of us. I need some air too.']],
tko:[['Съдията спира мача! Правилно решение.','The referee stops it! The right decision.'],['Край! Съдията каза достатъчно.','It is over! The referee has seen enough.']],
winR:[['Победа за червения ъгъл! Заслужена и красива.','Victory for the red corner! Well earned and beautiful.'],['Червеният ъгъл печели! Поздравления и за двамата.','The red corner wins! Congratulations to both.']],
winB:[['Победа за синия ъгъл! Заслужена и красива.','Victory for the blue corner! Well earned and beautiful.'],['Синият ъгъл печели! Поздравления и за двамата.','The blue corner wins! Congratulations to both.']],
draw:[['Равен мач! Днес няма победен.','It is a draw! Nobody lost today.']],
final:[['Дами и господа, това е финалът! По-голямо от това няма.','Ladies and gentlemen, this is the final! It does not get bigger than this.']],
replay:[['Да го видим отново на забавен кадър.','Let’s see that again in slow motion.'],['Ето го пак. Вижте само!','Here it is again. Just look at that!']]
};
// треньорът: обучение и история
const TL={
hi:['Здравей! Аз съм бай Стоян. Първо краката, после ръцете. Ела по-близо до мен.','Hello! I am coach Stoyan. Feet first, then hands. Come closer.'],
jab:['Лявата напред, бързо и право. Това е левият прав. Покажи ми три.','Left hand out, quick and straight. That is the jab. Show me three.'],
cross:['Сега дясната. Завърти и бедрото. Три пъти.','Now the right hand. Turn your hip into it. Three times.'],
hook:['Кроше. Лакътят е високо, ръката описва дъга. Две такива.','The hook. Elbow high, the hand swings in an arc. Give me two.'],
upper:['Ъперкът. Клекни леко и удари отдолу нагоре. Два пъти.','The uppercut. Dip a little and punch upward. Twice.'],
body:['Не само в главата. Удари два пъти в тялото.','Not only the head. Two punches to the body.'],
block:['Сега аз пращам удари. Вдигни ръкавиците и блокирай три.','Now punches come at you. Gloves up and block three.'],
dodge:['Блокът е добър, но най-добрият удар е този, който не те е стигнал. Избегни два.','Blocking is good, but the best punch is the one that misses you. Dodge two.'],
counter:['Избегни и веднага отговори. Това е контра. Една ми стига.','Dodge and answer right away. That is a counter. One is enough.'],
end:['Браво! Вече знаеш основите. И помни: на ринга сме съперници, а извън него сме приятели.','Well done! Now you know the basics. And remember: rivals in the ring, friends outside it.'],
good:['Точно така!','That’s it!'],good2:['Добре! Още!','Good! Again!'],good3:['Браво!','Well done!']
};
// историята: s = реплики [кой, български, английски], m = мини игра и цел, f = мач
const ST=[
{t:['Старата зала','The old gym'],s:[['','Горно Слънчево е малък град с една река, две пекарни и една стара боксова зала.','Sunnyhill is a small town with one river, two bakeries and one old boxing gym.'],['Бай Стоян','Затворено е от три години. Какво търсиш тук?','We closed three years ago. What are you doing here?'],['Ти','Искам да се науча. Истински.','I want to learn. For real.'],['Бай Стоян','Хм. Тогава първо избърши праха от чувала. С ръкавици.','Hm. Then dust off the bag first. With your gloves.']],m:['bag',120]},
{t:['Първият мач','The first match'],s:[['Ема','Записах те за градския турнир! Не ми благодари.','I signed you up for the town tournament! Don’t thank me.'],['Бай Стоян','Рано е. Но щом си на списъка, дръж ръцете горе.','It is too soon. But since you are on the list, keep your hands up.']],f:['Митко Хлебаря','Mitko the Baker','#c9a24a','#ffffff',0]},
{t:['Въжето','The rope'],s:[['Бай Стоян','Спечели с ръце. На следващия мач ще ти трябват крака.','You won with your hands. Next time you will need your feet.'],['Ти','Въже за скачане? Сериозно?','A skipping rope? Seriously?'],['Бай Стоян','Най-сериозното нещо в тази зала.','The most serious thing in this gym.']],m:['rope',25]},
{t:['Съперникът','The rival'],s:[['Роси Мълнията','Ти ли си чудото от Горно Слънчево? Ще приключа бързо.','So you are the wonder from Sunnyhill? This will be quick.'],['Ема','Не слушай. Помниш ли реката? Тя не спори с камъните. Заобикаля ги.','Don’t listen. Remember the river? It never argues with the rocks. It goes around them.']],f:['Роси Мълнията','Rosi Lightning','#e8579a','#14203f',1]},
{t:['Неочаквана помощ','Unexpected help'],s:[['Роси Мълнията','Хей. Това беше най-добрият ми мач. Може ли да тренираме заедно?','Hey. That was the best match I ever had. Can we train together?'],['Бай Стоян','Който уважава съперника си, е победил два пъти. Взимайте лапите!','Respect your opponent and you have won twice. Get the pads!']],m:['pads',18]},
{t:['Големият финал','The big final'],s:[['Ема','Целият град е тук. Дори пекарите затвориха!','The whole town is here. Even the bakers closed up!'],['Бай Стоян','Каквото и да стане, залата пак е отворена. Това вече го направи ти.','Whatever happens, the gym is open again. You already did that.'],['Ти','Тогава да излезем и да се забавляваме.','Then let’s go out there and have fun.']],f:['Краси Скалата','Krasi the Rock','#14203f','#8fb6ff',2]},
{t:['Краят е начало','The end is a beginning'],s:[['','В понеделник пред старата зала чакаха двайсет и три деца.','On Monday, twenty-three children were waiting outside the old gym.'],['Бай Стоян','Е? Кой ще избърше праха от чувала?','Well? Who is going to dust off the bag?'],['Ти','Аз ще им покажа.','I will show them.']]}
];
if(typeof module!=='undefined')module.exports={KL,TL,ST};
