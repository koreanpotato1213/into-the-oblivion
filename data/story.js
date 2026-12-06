// Story lines, in Korean and English. Placeholders: {name} the Keeper, {who} the monster speaking
// or asked about, {keepsake} what a retrieval asks for.
// speaker: 'narrator' | 'requester' | 'voice' (something in the dark) | a member of the cast.
// Unsettling, never graphic. Korean avoids particles right after a name.

const line = (speaker, en, ko) => Object.freeze({ speaker, en, ko });

// A failed job: the requester is taken by the horrors. One of these is chosen per job.
export const TAKEN = Object.freeze({
  rescue: Object.freeze([
    [
      line('narrator', 'The lantern gutters. You call their name. Something answers in their voice, from much too far down.', '등불이 흔들린다. 그 이름을 불러 본다. 아주 깊은 곳에서, 그 아이의 목소리를 한 무언가가 대답한다.'),
      line('requester', '{name}? I can see your light... why is it getting smaller?', '{name}? 불빛이 보여요... 그런데 왜 점점 작아져요?'),
      line('voice', 'Hush now. Nobody is looking for you.', '쉿. 너를 찾는 이는 아무도 없어.'),
      line('narrator', 'The light does not reach them. Soon you are not sure what you were calling.', '불빛은 닿지 않는다. 이윽고 무엇을 부르고 있었는지조차 흐려진다.')
    ],
    [
      line('requester', 'I waited right here, like you are supposed to.', '여기서 기다렸어요. 그러라고 들었으니까.'),
      line('voice', 'And you can go on waiting. We have all the time you will ever forget.', '그럼 계속 기다리렴. 네가 잊게 될 시간은 얼마든지 있어.'),
      line('requester', '...Who was supposed to come?', '...누가 오기로 했었죠?'),
      line('narrator', 'Footsteps lead into the dark. Only one set. They fade as you watch.', '발자국이 어둠 속으로 이어진다. 한 줄뿐이다. 지켜보는 사이에 희미해진다.')
    ],
    [
      line('narrator', 'Far below, a small voice counts out loud so it will not lose its place.', '저 아래에서 작은 목소리가, 자리를 잃지 않으려고 소리 내어 수를 센다.'),
      line('requester', 'Seven, eight... eight... what comes after eight?', '일곱, 여덟... 여덟... 그다음이 뭐였지?'),
      line('voice', 'Nothing comes after. That is the kindness of it.', '그다음은 없어. 그게 다정한 점이지.'),
      line('narrator', 'The counting stops. The quiet that follows is very careful.', '세는 소리가 멎는다. 뒤따르는 고요는 아주 조심스럽다.')
    ]
  ]),
  retrieval: Object.freeze([
    [
      line('requester', 'You did not bring it back. I thought I could go and look. Just for a moment.', '못 가져오셨군요. 잠깐이면 직접 찾아볼 수 있을 줄 알았어요.'),
      line('narrator', 'By the time you reach the dungeon entrance, a second lantern mark is already on the stair, going down.', '던전 입구에 닿았을 때는, 내려가는 계단에 이미 또 하나의 자국이 나 있다.'),
      line('voice', 'Come and find it. Come and find it. What was it again?', '와서 찾아. 와서 찾아. 그런데 뭐였더라?'),
      line('narrator', 'At the Quest Board, one request has no name on it any more.', '의뢰 게시판에 붙은 부탁 하나에, 이제 이름이 없다.')
    ],
    [
      line('requester', '{name}, if it is gone, then what was it that I loved?', '{name}, 그게 사라졌다면, 내가 아꼈던 건 대체 뭐였을까요?'),
      line('voice', 'We can show you. Step a little closer. A little closer.', '보여 줄게. 조금만 더 가까이. 조금만 더.'),
      line('narrator', 'You turn at the sound. The place where they stood is only lamplight now.', '소리에 돌아본다. 그가 서 있던 자리에는 이제 등불 빛뿐이다.')
    ],
    [
      line('narrator', 'That night someone knocks at the Lantern House, three times, very politely.', '그날 밤, 누군가 등불의 집 문을 세 번, 아주 정중하게 두드린다.'),
      line('requester', 'I am only going to fetch it. Please do not worry.', '가지러 가는 것뿐이에요. 걱정 마세요.'),
      line('narrator', 'When you open the door, the street is empty, and the nearest lamp is out.', '문을 열자 거리는 비어 있고, 가장 가까운 등불이 꺼져 있다.')
    ]
  ]),
  bounty: Object.freeze([
    [
      line('requester', 'It is still down there, frightening everyone. I will go and calm it myself.', '아직도 저 아래에서 다들 겁주고 있어요. 제가 직접 가서 달래 볼게요.'),
      line('voice', 'Brave little thing. Come closer. We are very calm down here.', '용감하기도 하지. 더 가까이 오렴. 여기 아래는 아주 고요하단다.'),
      line('narrator', 'The frightened one is quiet the next day. So is the one who went to help.', '다음 날, 겁에 질렸던 그것은 조용하다. 도우러 간 이도 조용하다.')
    ]
  ]),
  delivery: Object.freeze([
    [
      line('requester', 'Is that you with my parcel? ...No. That is not your lantern.', '소포를 가져온 거예요? ...아니네요. 그건 당신 등불이 아니에요.'),
      line('voice', 'We brought you something better than a parcel. We brought you quiet.', '소포보다 좋은 걸 가져왔단다. 고요를 가져왔지.'),
      line('narrator', 'Somewhere on the last floor, someone stops waiting. Nobody can say for whom.', '마지막 층 어딘가에서 누군가 기다림을 멈춘다. 누구를 기다렸는지는 아무도 모른다.')
    ]
  ]),
  survey: Object.freeze([
    [
      line('narrator', 'The map you were making is still in the asker\'s paws when they go down to finish it.', '그리던 지도를 그대로 쥔 채, 부탁한 이가 마저 그리려고 내려간다.'),
      line('voice', 'Draw us a door. Any door. We will be on the other side.', '문 하나만 그려 주렴. 아무 문이나. 우리는 그 너머에 있을게.'),
      line('narrator', 'The map comes back up the stairs on its own. Every room on it is the same room.', '지도만 혼자 계단을 올라온다. 그려진 방은 모두 같은 방이다.')
    ]
  ])
});

// Which scene a failed job plays: fixed by the job's number.
export const takenScene = (job) => TAKEN[job.type][job.id % TAKEN[job.type].length];

// ================================================================ the cast (humans)
// Their pictures are in sprites.js.
export const CAST = Object.freeze({
  maud: Object.freeze({ en: 'Maud', ko: '모드' }),
  odile: Object.freeze({ en: 'Odile', ko: '오딜' }),
  bram: Object.freeze({ en: 'Bram', ko: '브램' }),
  isolde: Object.freeze({ en: 'Isolde', ko: '이졸데' }),
  corwen: Object.freeze({ en: 'Corwen', ko: '코웬' }),
  vesper: Object.freeze({ en: 'Vesper', ko: '베스퍼' })
});

// ================================================================ story jobs (one per act)
// Clearing one unlocks the next dungeon. A failed story job stays on the Quest Board.
export const STORY_JOBS = Object.freeze([
  Object.freeze({
    title: { en: 'Reopen the oil sluice', ko: '기름 수문 다시 열기' },
    about: { en: 'The town\'s old lamp-oil waterworks has been forgotten, and the lamps are starving. Find the sluice on the last floor.', ko: '마을의 오래된 등유 수로가 잊혀, 등불들이 굶주리고 있습니다. 마지막 층에서 수문을 찾으세요.' }
  }),
  Object.freeze({
    title: { en: 'Recover the torn pages', ko: '찢겨 나간 책장 되찾기' },
    about: { en: 'The town\'s records stay real only while they are read aloud, and someone has been tearing out names. Find the pages on the last floor.', ko: '마을의 기록은 누군가 소리 내어 읽는 동안에만 남는데, 누군가 이름들을 찢어 가고 있습니다. 마지막 층에서 책장을 찾으세요.' }
  }),
  Object.freeze({
    title: { en: 'Bring the names to Vesper', ko: '베스퍼에게 이름 전하기' },
    about: { en: 'At the heart of the carnival that nobody remembers, a former keeper is waiting. Carry the pages to the last floor.', ko: '아무도 기억하지 못하는 유원지의 한가운데에서, 옛 지기가 기다리고 있습니다. 책장을 마지막 층까지 가져가세요.' }
  })
]);

// ================================================================ story scenes
export const SCENES = Object.freeze({
  // after New Game, before the name is asked
  opening: [
    line('narrator', 'Night in Waylight Square. Across the street, a lamp goes out.', '길등 광장의 밤. 길 건너 등불 하나가 꺼진다.'),
    line('narrator', 'Nobody looks up. A moment later, nobody remembers there was a lamp.', '아무도 고개를 들지 않는다. 잠시 뒤에는, 거기 등불이 있었다는 것조차 아무도 모른다.'),
    line('maud', 'You saw that. Good. Not many can, any more.', '봤구나. 다행이다. 이제는 볼 수 있는 이가 많지 않거든.'),
    line('maud', 'Under this town lies the Oblivion. Whatever nobody remembers sinks into it, and it has started to rise.', '이 마을 아래에는 망각이 있어. 아무도 기억하지 않는 것은 그리로 가라앉지. 그런데 그것이 차오르기 시작했어.'),
    line('maud', 'Someone has to go down and bring back what we are losing. The last keeper will not.', '누군가는 내려가서 우리가 잃어 가는 것을 되찾아 와야 해. 지난번 지기는 가지 않을 거고.'),
    line('narrator', 'Maud presses an unlit lantern into your hands.', '모드가 불 꺼진 등불을 당신의 손에 쥐여 준다.'),
    line('maud', 'It needs to know who is holding it. What should I call you?', '등불은 누가 자신을 드는지 알아야 해. 뭐라고 부르면 될까?')
  ],
  // after the name, before the starter choice
  lantern: [
    line('maud', '{name}. A name is an anchor. Keep hold of it.', '{name}. 이름은 닻이야. 꼭 붙들고 있으렴.'),
    line('narrator', 'The lantern lights. In its glow, three small creatures stir and wake.', '등불이 켜진다. 그 빛 속에서 작은 생명 셋이 뒤척이며 깨어난다.'),
    line('maud', 'One of them wants to walk with you first. The others will find their way.', '그중 하나가 먼저 너와 걷고 싶어 하는구나. 나머지도 알아서 찾아올 거야.')
  ],
  // first time in the square
  welcome: [
    line('isolde', 'You are the new keeper? I read the pleas aloud here, so the ones asking are not forgotten.', '새로 온 지기인가요? 저는 여기서 부탁을 소리 내어 읽어요. 부탁한 이들이 잊히지 않도록요.'),
    line('maud', '{name}, the lamps are starving. Their oil comes from the old waterworks, down in the Blackwater Undercroft.', '{name}, 등불들이 굶고 있어. 등유는 검은물 지하묘의 오래된 수로에서 오는데 말이야.'),
    line('maud', 'Take the story job from the Quest Board when you are ready. Pack well first. Whatever you drop down there stays forgotten.', '준비되면 의뢰 게시판에서 이야기 의뢰를 받으렴. 먼저 짐을 잘 챙기고. 아래에서 떨어뜨린 것은 영영 잊히니까.')
  ],
  after_act1: [
    line('narrator', 'Oil moves through the old pipes again. One by one, the lamps drink and brighten.', '오래된 관으로 기름이 다시 흐른다. 등불들이 하나씩 목을 축이며 밝아진다.'),
    line('narrator', 'Beside the sluice you found a shard of a broken lantern. A single letter is scratched into it: V.', '수문 곁에서 깨진 등불 조각을 주웠다. 글자 하나가 새겨져 있다. V.'),
    line('maud', '...Give that here. No. Keep it. I would only want to forget I saw it.', '...이리 줘 봐. 아니, 네가 가지고 있으렴. 나는 봤다는 걸 잊고 싶어질 테니까.'),
    line('bram', 'Strangest thing. I sold a lamp to somebody with a V on theirs. Or did I? Anyway, that will be, um, some money.', '이상하지. V가 새겨진 등불을 든 손님에게 뭘 판 적이 있는데. 있었나? 아무튼 값은, 어, 얼마였더라.'),
    line('isolde', 'The records in the Mutterstacks are going quiet. When nobody reads them aloud, the names stop being real.', '웅얼 서고의 기록들이 조용해지고 있어요. 아무도 소리 내어 읽지 않으면, 이름은 더 이상 진짜가 아니게 돼요.'),
    line('narrator', 'The way to the Mutterstacks is open.', '웅얼 서고로 가는 길이 열렸다.')
  ],
  after_act2: [
    line('odile', 'I write everything down so nothing is lost. These pages were torn out cleanly. By someone careful.', '아무것도 잃지 않도록 나는 모든 것을 적어 둬요. 이 책장들은 깔끔하게 뜯겼어요. 꼼꼼한 누군가의 손으로요.'),
    line('narrator', 'The pages list companions: their names, and the day each one was lost in the Gloaming Carnival.', '책장에는 동료들의 이름과, 땅거미 유원지에서 하나씩 잃은 날짜가 적혀 있다.'),
    line('narrator', 'Under them is a keeper\'s own entry, struck through so hard that the paper is torn.', '그 아래에는 어느 지기 본인의 기록이, 종이가 찢어질 만큼 세게 그어져 지워져 있다.'),
    line('maud', 'Vesper. We learned to carry the light together. They lost every one of their companions down there, in one night.', '베스퍼야. 우리는 함께 등불 드는 법을 배웠지. 그 아이는 저 아래에서 하룻밤에 동료를 모두 잃었어.'),
    line('maud', 'Then they put out their own lantern. Now they think the kindest thing is for all of us to forget, until nothing is left that can hurt.', '그러고는 자기 등불을 꺼 버렸어. 이제는 우리 모두가 잊는 게 가장 다정한 일이라고 믿는 거야. 아플 것이 하나도 남지 않을 때까지.'),
    line('maud', '{name}, take them their names. I cannot make that walk. You can.', '{name}, 그 이름들을 전해 줘. 나는 그 길을 갈 수 없지만, 너라면 갈 수 있어.'),
    line('narrator', 'The way to the Gloaming Carnival is open.', '땅거미 유원지로 가는 길이 열렸다.')
  ],
  // at the heart of the carnival, right after the last story job
  ending: [
    line('narrator', 'Past the last stall, under lights that nobody switched on, someone sits holding a dark lantern.', '마지막 가판대 너머, 아무도 켜지 않은 불빛 아래에 누군가 꺼진 등불을 들고 앉아 있다.'),
    line('voice', 'The show is not over. It need never be over. Nobody here remembers how it ends.', '공연은 끝나지 않았어요. 끝날 필요도 없지요. 여기서는 아무도 결말을 기억하지 못하니까.'),
    line('vesper', 'Another keeper. Put your light out. It only shows you what you are going to lose.', '또 지기인가. 그 불 꺼. 앞으로 잃을 것만 비춰 줄 뿐이야.'),
    line('narrator', 'You do not argue. You open the torn pages and read the first name aloud.', '당신은 다투지 않는다. 찢겨 나간 책장을 펴고 첫 번째 이름을 소리 내어 읽는다.'),
    line('vesper', 'Stop. ...Stop. I had that one nearly gone.', '그만. ...그만해. 그 이름은 거의 다 지웠단 말이야.'),
    line('narrator', 'You read the second name, and the third. Your companions are silent in the lantern, listening.', '두 번째 이름, 세 번째 이름을 읽는다. 등불 속의 동료들이 숨죽여 듣는다.'),
    line('vesper', 'He used to sleep on my boots. She was afraid of the music. ...I remember. Oh. It hurts. I remember.', '그 아이는 내 장화 위에서 잠들곤 했어. 저 아이는 음악을 무서워했고. ...기억나. 아. 아파. 기억나.'),
    line('narrator', 'Vesper holds the dark lantern out to yours. The flame passes across.', '베스퍼가 꺼진 등불을 당신의 등불에 가져다 댄다. 불꽃이 옮겨붙는다.'),
    line('narrator', 'All across the carnival, the Forgotten fall still.', '유원지 곳곳에서, 잊힌 것들이 가만히 멈춘다.')
  ],
  // back in the square after the ending
  epilogue: [
    line('narrator', 'The lamps of Waylight Square come back one at a time.', '길등 광장의 등불들이 하나씩 다시 켜진다.'),
    line('isolde', 'I read three new names at the Post this morning. Nobody had to ask me to.', '오늘 아침 기둥에서 새 이름 셋을 읽었어요. 누가 부탁하지 않았는데도요.'),
    line('vesper', 'I will tend the lamps for a while. It is a thing I can do and still remember.', '당분간은 내가 등불을 돌볼게. 기억한 채로도 할 수 있는 일이니까.'),
    line('maud', 'The Oblivion has drawn back, {name}. It has not gone. People will always forget things.', '망각이 물러났어, {name}. 사라진 건 아니야. 사람은 늘 무언가를 잊으니까.'),
    line('maud', 'So the Quest Board will keep filling. And you will keep your lantern lit.', '그러니 의뢰 게시판은 계속 채워지겠지. 너는 네 등불을 계속 켜 두고.'),
    line('narrator', 'The story is complete. Every dungeon stays open, and new pleas keep arriving.', '이야기가 끝났습니다. 모든 던전은 계속 열려 있고, 새 부탁이 계속 찾아옵니다.')
  ],
  // a failed story job: unsettling, and the story can still go on
  story_fail_1: [
    line('narrator', 'You wake on the stair above the dungeon entrance with no oil on your hands and a gap where the walk down should be.', '던전 입구 위 계단에서 눈을 뜬다. 손에는 기름 한 방울 없고, 내려갔던 기억이 비어 있다.'),
    line('voice', 'Leave the lamps to sleep. They are so tired of being looked at.', '등불들은 자게 내버려 둬. 누가 쳐다보는 데 지쳤어.'),
    line('maud', 'Another lamp went out while you were gone. The sluice is still there. Rest, then try again.', '네가 없는 동안 등불이 하나 더 꺼졌어. 수문은 아직 거기 있어. 쉬었다가 다시 가 보렴.')
  ],
  story_fail_2: [
    line('narrator', 'Somewhere below, the reading voice loses its place, starts over, and loses it again.', '저 아래 어딘가에서 읽던 목소리가 자리를 놓치고, 처음부터 읽다가, 또 놓친다.'),
    line('voice', 'A shorter book is a kinder book.', '책은 얇을수록 다정한 법이지.'),
    line('odile', 'I had a name written here. I know I did. Please go back while I can still tell there is a gap.', '여기에 이름이 하나 적혀 있었어요. 분명히요. 빈자리라는 걸 제가 아직 알아볼 수 있을 때 다시 가 주세요.')
  ],
  story_fail_3: [
    line('narrator', 'The waltz follows you all the way up. It is playing a little slower than before.', '왈츠가 올라오는 내내 따라온다. 아까보다 조금 더 느리다.'),
    line('vesper', 'You see? It is easier to stop. Come back when you want to stop too.', '봤지? 그만두는 게 더 쉬워. 너도 그만두고 싶어지면 다시 와.'),
    line('maud', 'You still have the pages, and your own name. Both of those matter. When you are ready.', '책장도, 네 이름도 아직 네게 있어. 둘 다 중요한 거야. 준비되면 가자.')
  ]
});

// ================================================================ ordinary jobs
// What the asker says for the newer kinds of job (the same words for every species).
export const JOB_PLEAS = Object.freeze({
  bounty: line('requester', 'A {quarry} down there has gone wild with fear. It frightens everyone who comes near. Please calm it down for good.', '저 아래 {quarry} 하나가 두려움에 사나워졌어요. 다가오는 누구에게나 겁을 줘요. 부디 완전히 진정시켜 주세요.'),
  delivery: line('requester', 'I am waiting on the last floor and cannot climb out yet. Bring me this parcel? It is from home.', '마지막 층에서 기다리는데 아직 올라갈 수가 없어요. 이 소포를 가져다주실래요? 집에서 온 거예요.'),
  survey: line('requester', 'The last floor keeps changing and we keep getting lost. Walk most of it, so we know what is there now.', '마지막 층이 자꾸 바뀌어서 다들 길을 잃어요. 대부분을 걸어 보고, 지금 무엇이 있는지 알려 주세요.')
});

// What the asker says on the Quest Board (a rescue is asked by their kin).
export const PLEAS = Object.freeze({
  murkglim: { rescue: line('requester', 'One of ours followed a drip into the dark and did not come back to the glow.', '우리 중 하나가 물방울 소리를 따라 어둠에 들어가서, 빛으로 돌아오지 않았어요.'), retrieval: line('requester', 'My {keepsake} sank under the black water. I can still just about picture it.', '{keepsake} — 검은 물 밑으로 가라앉았어요. 아직은 어렴풋이 모습이 떠올라요.') },
  sobwing: { rescue: line('requester', 'My sibling flew down to see where the water goes. Please, before their name feels strange to say.', '동생이 물이 어디로 가는지 보러 내려갔어요. 부디, 그 이름이 낯설어지기 전에.'), retrieval: line('requester', 'I cried over my {keepsake} so long I am forgetting why. Please bring it, so I can remember.', '{keepsake} 때문에 너무 오래 울어서 이유를 잊어 가요. 다시 기억할 수 있게 찾아 주세요.') },
  folioworm: { rescue: line('requester', 'My cousin went to finish a book. The last page keeps moving farther away.', '사촌이 책 한 권을 끝까지 읽으러 갔어요. 마지막 장이 자꾸 멀어진대요.'), retrieval: line('requester', 'I marked my place with my {keepsake}. I have lost the place, and now the mark.', '{keepsake} — 읽던 자리에 끼워 두었는데, 자리도 표시도 잃어버렸어요.') },
  smearling: { rescue: line('requester', 'One of our little blots got read over and smudged away somewhere in the stacks.', '우리 꼬마 얼룩 하나가 서고 어딘가에서 글에 덮여 번져 버렸어요.'), retrieval: line('requester', 'I left my {keepsake} on a shelf. The shelf is not where it was. Is any shelf?', '{keepsake} — 책장에 두었는데 그 책장이 제자리에 없어요. 제자리에 있는 책장이 있긴 할까요?') },
  clatterkey: { rescue: line('requester', 'Our drummer went to find the music. The beat from below is getting slower.', '우리 북잡이가 음악을 찾으러 갔어요. 아래에서 들리는 박자가 점점 느려져요.'), retrieval: line('requester', 'My {keepsake} is somewhere at the fair. It wound me up when nobody else would.', '{keepsake} — 유원지 어딘가에 있어요. 아무도 감아 주지 않을 때 나를 감아 준 거예요.') },
  fraycoil: { rescue: line('requester', 'One of us wrapped round a carousel horse and rode on after the lights should have gone out.', '우리 중 하나가 회전목마에 몸을 감고, 불이 꺼졌어야 할 시간까지 돌고 있어요.'), retrieval: line('requester', 'I dropped my {keepsake} on the midway. Without it I keep coming unravelled.', '{keepsake} — 유원지 길에 떨어뜨렸어요. 그게 없으니 자꾸 올이 풀려요.') },
  pipetoad: { rescue: line('requester', 'Our smallest hopped down a drain to hear its own echo. The echo came back alone.', '제일 작은 아이가 메아리를 들으려고 배수구로 뛰어들었어요. 메아리만 혼자 돌아왔고요.'), retrieval: line('requester', 'My {keepsake} washed down the pipes. I can hear it knocking somewhere below.', '{keepsake} — 배관을 타고 쓸려 내려갔어요. 저 아래 어디선가 부딪히는 소리가 들려요.') },
  valvesnail: { rescue: line('requester', 'One of us went to shut a leak. We are slow, but not this slow.', '우리 중 하나가 새는 곳을 잠그러 갔어요. 우리가 느리긴 해도 이렇게까지는 아니에요.'), retrieval: line('requester', 'I set down my {keepsake} to turn a wheel. The water was patient. It took it.', '{keepsake} — 밸브를 돌리느라 내려놓았더니, 물이 조용히 가져갔어요.') },
  quillbur: { rescue: line('requester', 'My nestmate went to fix a spelling mistake. The mistake keeps getting longer.', '한 둥지 친구가 틀린 글자를 고치러 갔어요. 틀린 곳이 자꾸 길어진대요.'), retrieval: line('requester', 'I used my {keepsake} to hold my place. Please. All my quills are standing up.', '{keepsake} — 제 자리를 표시해 두던 거예요. 부탁해요. 가시가 전부 곤두섰어요.') },
  waxwick: { rescue: line('requester', 'One of ours went to seal a letter nobody remembers writing.', '우리 중 하나가, 누가 썼는지 아무도 모르는 편지를 봉하러 갔어요.'), retrieval: line('requester', 'My {keepsake} was sealed away with a stack of old files. I have gone quite soft over it.', '{keepsake} — 오래된 서류 더미와 함께 봉해졌어요. 생각만 해도 마음이 녹아내려요.') },
  tatterkite: { rescue: line('requester', 'The wind at the fair took one of us up and has not put them down.', '유원지의 바람이 우리 중 하나를 데려가서 아직 내려놓지 않았어요.'), retrieval: line('requester', 'My {keepsake} was tied to my tail. Now I have only the knot.', '{keepsake} — 꼬리에 묶어 두었는데, 지금은 매듭만 남았어요.') },
  stubbin: { rescue: line('requester', 'One of us queued for the last ride. The line has not moved since.', '우리 중 하나가 마지막 놀이기구 줄에 섰어요. 그 뒤로 줄이 한 칸도 안 줄어요.'), retrieval: line('requester', 'I dropped my {keepsake} at the ticket booth. No refunds, the sign says. Please prove it wrong.', '{keepsake} — 매표소 앞에서 떨어뜨렸어요. 환불 불가라고 쓰여 있지만, 틀렸다고 보여 주세요.') },
  siltwhelk: { rescue: line('requester', 'One of us went down to taste the deep silt. The silt has not let go.', '우리 중 하나가 깊은 진흙 맛을 보러 내려갔어요. 진흙이 놓아주질 않아요.'), retrieval: line('requester', 'My {keepsake} sank into the mud. I would dig, but I am very slow.', '{keepsake} — 진흙 속으로 가라앉았어요. 파 보고 싶지만 제가 너무 느려요.') },
  grateling: { rescue: line('requester', 'My twin slid under a drain and forgot which way is up.', '제 쌍둥이가 배수구 밑으로 미끄러져서 위가 어딘지 잊어버렸대요.'), retrieval: line('requester', 'My {keepsake} slipped between my bars. It always does. This time it did not stop.', '{keepsake} — 제 창살 사이로 빠졌어요. 늘 그래요. 이번엔 멈추지 않았고요.') },
  bindmoth: { rescue: line('requester', 'A friend flew into a closed book and the book will not open.', '친구가 덮인 책 속으로 날아들었는데, 책이 열리지 않아요.'), retrieval: line('requester', 'My {keepsake} was pressed between two pages. Somebody shelved the book.', '{keepsake} — 책장 사이에 끼워 두었는데, 누가 그 책을 꽂아 버렸어요.') },
  inkwisp: { rescue: line('requester', 'One of us flickered too close to the dark. It went out, but not gone. Please.', '우리 중 하나가 어둠에 너무 가까이 일렁였어요. 꺼졌지만 사라진 건 아니에요. 부탁해요.'), retrieval: line('requester', 'I wrote my name on my {keepsake} so I would remember. Now I cannot find either.', '{keepsake} — 잊지 않으려고 제 이름을 써 두었어요. 이제 둘 다 못 찾겠어요.') },
  cottonmaw: { rescue: line('requester', 'Another prize from my shelf was carried off. Nobody won it. It was just taken.', '제 선반의 다른 경품이 끌려갔어요. 아무도 따지 않았는데, 그냥 가져갔어요.'), retrieval: line('requester', 'My {keepsake} was the only thing anyone ever gave me. It is somewhere in the tents.', '{keepsake} — 누가 저한테 준 유일한 거예요. 천막들 어딘가에 있어요.') },
  calliopede: { rescue: line('requester', 'One of my pipes rolled away and is playing alone somewhere. Out of tune.', '제 파이프 하나가 굴러가서 어딘가에서 혼자 울리고 있어요. 음도 안 맞게요.'), retrieval: line('requester', 'My {keepsake} fell into the music. I can hear it under every waltz.', '{keepsake} — 음악 속으로 떨어졌어요. 왈츠마다 그 아래에서 들려요.') }
});

// A word of thanks on Results.
export const THANKS = Object.freeze({
  murkglim: line('requester', 'The glow is whole again. We will remember who brought the light.', '빛이 다시 온전해졌어요. 불을 가져다준 이를 기억할게요.'),
  sobwing: line('requester', 'I remember why now. I am crying, but it is the good kind.', '이제 이유가 기억나요. 눈물이 나지만, 좋은 눈물이에요.'),
  folioworm: line('requester', 'I have my place back. I will write your name in the margin.', '읽던 자리를 되찾았어요. 당신 이름을 여백에 적어 둘게요.'),
  smearling: line('requester', 'You kept me from running together with the rest. Thank you!', '덕분에 다른 얼룩과 섞이지 않았어요. 고마워요!'),
  clatterkey: line('requester', 'Tum, tum, tum. That one is for you.', '둥, 둥, 둥. 이건 당신을 위한 박자예요.'),
  fraycoil: line('requester', 'All stitched up again. Mostly. Thank you.', '다시 잘 꿰매졌어요. 대부분은요. 고마워요.'),
  pipetoad: line('requester', 'Croak! The echo has company again.', '개굴! 메아리에게 다시 짝이 생겼어요.'),
  valvesnail: line('requester', 'Sealed tight, and nothing missing. Thank you.', '꽉 잠겼고, 빠진 것도 없어요. 고마워요.'),
  quillbur: line('requester', 'My quills are lying flat again. That means thank you.', '가시가 다시 누웠어요. 고맙다는 뜻이에요.'),
  waxwick: line('requester', 'Consider this sealed with my gratitude.', '이 고마움은 제 도장으로 꼭 봉해 둘게요.'),
  tatterkite: line('requester', 'I could fly on this for a week. Thank you!', '이 기분이면 일주일은 날 수 있어요. 고마워요!'),
  stubbin: line('requester', 'Admit one grateful friend. That is me.', '고마워하는 친구 한 명 입장. 그게 저예요.'),
  siltwhelk: line('requester', 'Slow thanks are still thanks. Thank you.', '느린 고마움도 고마움이에요. 고마워요.'),
  grateling: line('requester', 'Nothing slipped through this time. Thank you.', '이번엔 아무것도 빠져나가지 않았어요. 고마워요.'),
  bindmoth: line('requester', 'I will press this day between my pages.', '오늘을 제 책장 사이에 꼭 끼워 둘게요.'),
  inkwisp: line('requester', 'I am burning a little brighter. That is you.', '조금 더 밝게 타고 있어요. 당신 덕분이에요.'),
  cottonmaw: line('requester', 'You won something after all. My gratitude.', '결국 뭔가를 따셨네요. 제 고마움이요.'),
  calliopede: line('requester', 'All my pipes are in tune again. Listen.', '파이프가 전부 다시 음이 맞아요. 들어 보세요.')
});

// ================================================================ visitors from Farlamp
// {who} is the name you gave them (or their species name).
const visit = (en, ko) => line('requester', en, ko);
export const VISITS = Object.freeze({
  dolmoss: [visit('{name}! In Farlamp I am a doorstep. A very good one. People sit on me and talk.', '{name}! 먼등 마을에서 나는 문 앞 디딤돌이야. 아주 좋은 디딤돌. 다들 앉아서 이야기해.'), visit('A child there asked who named me {who}. I told them about you.', '거기 아이가 {who}(이)라는 이름은 누가 지었냐고 물었어. 네 이야기를 해 줬지.')],
  origale: [visit('I carry letters in Farlamp now. None of them get lost, {name}. I check twice.', '지금은 먼등 마을에서 편지를 날라. 하나도 안 잃어버려, {name}. 두 번씩 확인하거든.'), visit('From the roof there I can see your lamp. I fold one wing at it every evening.', '거기 지붕에서는 네 등불이 보여. 저녁마다 그쪽으로 날개 한 번 접어.')],
  patchmere: [visit('I nap by Farlamp\'s big stove. They sewed me a new square. It has your colour in it.', '먼등 마을의 큰 난로 옆에서 낮잠 자. 새 천 조각을 달아 줬는데, 네 색깔이 들어 있어.'), visit('Sleep well, {name}? You look tired. {who} can tell.', '잘 자고 있어, {name}? 피곤해 보여. {who}에게는 다 보여.')],
  murkglim: [visit('Farlamp has a well that needed a light. Now it has me.', '먼등 마을에 빛이 필요한 우물이 있었어. 지금은 내가 거기 있어.'), visit('I still know the sound of your lantern, {name}. Even from across the dark.', '{name}, 네 등불 소리는 아직 알아. 어둠 건너에서도.')],
  sobwing: [visit('In Farlamp I water the window boxes. I only have to think of something a little sad.', '먼등 마을에서는 창가 화분에 물을 줘. 살짝 슬픈 생각만 하면 되거든.'), visit('I thought of leaving you, for the flowers. They came up very tall.', '꽃에 물 주려고 너를 떠나던 날을 떠올렸어. 꽃이 아주 크게 자랐어.')],
  folioworm: [visit('I keep Farlamp\'s only library. There is a chapter on you. It is not finished.', '먼등 마을의 하나뿐인 서고를 맡고 있어. 네 이야기를 쓴 장이 있는데, 아직 안 끝났어.'), visit('Someone there reads aloud every night. Nothing goes missing, {name}.', '거기서는 밤마다 누군가 소리 내어 읽어. 아무것도 사라지지 않아, {name}.')],
  smearling: [visit('I sign things in Farlamp! Very official. Very smudgy.', '먼등 마을에서 도장 찍는 일을 해! 아주 중요한 일이야. 아주 잘 번져.'), visit('I wrote {who} on the town gate. They let me keep it there.', '마을 문에 {who}(이)라고 써 놨어. 그대로 두라고 했어.')],
  clatterkey: [visit('I drum the hours in Farlamp. They are slightly the wrong length. Nobody minds.', '먼등 마을에서 북으로 시간을 알려. 길이가 조금씩 안 맞는데, 아무도 뭐라 안 해.'), visit('Wind me for old times, {name}?', '{name}, 옛날 생각해서 태엽 한 번 감아 줄래?')],
  fraycoil: [visit('I am a washing line in Farlamp, three days a week. It pays in naps.', '먼등 마을에서 일주일에 사흘은 빨랫줄 일을 해. 품삯은 낮잠이야.'), visit('Someone retied my loose thread. I told them {who} used to have a keeper for that.', '누가 내 풀린 올을 다시 묶어 줬어. {who}에게는 원래 그걸 해 주던 지기가 있었다고 말해 줬지.')],
  pipetoad: [visit('Farlamp has a very long drain. I sing into it, {name}. It sings back.', '먼등 마을에는 아주 긴 배수관이 있어. 내가 노래하면 되돌려 불러 줘, {name}.'), visit('They wanted a name for the new fountain. I suggested {who}.', '새 분수 이름을 정한대서 {who}(이)라고 하자고 했어.')],
  valvesnail: [visit('I look after the water gates in Farlamp. I have never once rushed.', '먼등 마을에서 수문을 맡고 있어. 한 번도 서두른 적 없어.'), visit('It took me a long while to walk here, {name}. Worth it.', '{name}, 여기까지 오는 데 한참 걸렸어. 그럴 만했어.')],
  quillbur: [visit('I write the shop signs in Farlamp. Most of them are spelled.', '먼등 마을에서 가게 간판을 써. 대부분은 맞춤법이 맞아.'), visit('I still sign my work {who}. People ask who named me. I say a keeper.', '아직도 글 끝에 {who}(이)라고 서명해. 누가 지어 줬냐고 하면 어떤 지기라고 해.')],
  waxwick: [visit('In Farlamp, every letter waits for my stamp. I am quite important now.', '먼등 마을의 편지는 전부 내 도장을 기다려. 이제 나 꽤 중요해.'), visit('I sealed a letter to you, {name}. Then I thought I would just come.', '{name}에게 쓴 편지를 봉했다가, 그냥 직접 오기로 했어.')],
  tatterkite: [visit('The children in Farlamp patched me with five colours. Look.', '먼등 마을 아이들이 다섯 가지 색으로 나를 기워 줬어. 봐.'), visit('On a clear night I fly high enough to see your square, {name}.', '맑은 밤에는 네 광장이 보일 만큼 높이 날아, {name}.')],
  stubbin: [visit('I run the door at the Farlamp playhouse. Nobody gets turned away.', '먼등 마을 극장에서 문을 맡고 있어. 아무도 돌려보내지 않아.'), visit('I saved you a seat there, {name}. The ticket says {who}. That is from me.', '{name}, 네 자리를 맡아 뒀어. 표에는 {who}(이)라고 적었어. 내가 주는 거야.')],
  siltwhelk: [visit('Farlamp has a mud pond. I have been in it all month. Do not tell anyone, {name}.', '먼등 마을엔 진흙 연못이 있어. 한 달 내내 거기 있었어. 비밀이야, {name}.'), visit('My shell still says {who} on the inside. I scratched it there myself.', '내 껍데기 안쪽엔 아직 {who}(이)라고 쓰여 있어. 내가 직접 긁어 새겼어.')],
  grateling: [visit('I guard the cellar door in Farlamp now. Nothing gets through me. Mostly.', '이제 먼등 마을 지하실 문을 지켜. 아무것도 못 지나가. 대체로.'), visit('I came to see if your drains are tidy, {name}. They are not.', '{name}, 네 배수구가 깨끗한지 보러 왔어. 아니더라.')],
  bindmoth: [visit('The Farlamp library leaves a window open for me. I read by moonlight.', '먼등 마을 도서관이 날 위해 창문을 열어 둬. 달빛으로 책을 읽어.'), visit('I found a book with a keeper like you in it, {name}. It ends well.', '{name}, 너 같은 지기가 나오는 책을 찾았어. 끝이 좋아.')],
  inkwisp: [visit('I light the reading lamps in Farlamp. They burn blue now. People like it.', '먼등 마을 독서등을 내가 켜. 이제 파랗게 타. 다들 좋아해.'), visit('I still write {who} at the top of every page. It keeps me lit.', '아직도 모든 쪽 맨 위에 {who}(이)라고 써. 그래야 꺼지지 않아.')],
  cottonmaw: [visit('A child in Farlamp sleeps with me every night. I am finally someone\'s prize.', '먼등 마을의 한 아이가 매일 밤 나랑 같이 자. 드디어 누군가의 경품이 됐어.'), visit('They sewed my mouth a little smaller, {name}. I can still smile.', '{name}, 사람들이 내 입을 조금 작게 꿰매 줬어. 그래도 웃을 수 있어.')],
  calliopede: [visit('I play the Farlamp dances. Every song in tune, every Saturday.', '먼등 마을 무도회에서 연주해. 토요일마다, 모든 곡을 음 맞춰서.'), visit('I wrote a tune called {who}. It is short but cheerful, {name}.', '{who}(이)라는 곡을 썼어. 짧지만 밝아, {name}.')]
});

// ================================================================ a word in the square
// What each townsperson says when you talk to them: one line for acts 1, 2, 3 and after the end.
const says = (speaker, en, ko) => line(speaker, en, ko);
export const TALK = Object.freeze({
  maud: [
    says('maud', 'The sluice is down in the Undercroft. Pack for the dark, {name}.', '수문은 지하묘에 있어. 어둠에 대비해서 짐을 챙기렴, {name}.'),
    says('maud', 'The library is long and it whispers. Do not listen alone.', '서고는 길고 속삭임이 있어. 혼자 듣지는 말고.'),
    says('maud', 'Vesper was gentle once. I do not think that part is gone.', '베스퍼는 원래 다정한 아이였어. 그 마음이 사라졌다고는 생각 안 해.'),
    says('maud', 'I sleep now. Most nights. Thank you, {name}.', '이제는 잠이 와. 거의 매일. 고마워, {name}.')
  ],
  odile: [
    says('odile', 'Whatever you leave with me is written down. It stays.', '여기에 맡긴 것은 전부 적어 둬요. 사라지지 않아요.'),
    says('odile', 'A page came back blank this morning. It was not blank yesterday.', '오늘 아침에 돌아온 책장 하나가 비어 있었어요. 어제는 아니었는데.'),
    says('odile', 'I have copied the names twice. Carry the pages. I will keep the copies.', '이름들은 두 번 베껴 뒀어요. 책장은 가져가세요. 사본은 내가 지킬게요.'),
    says('odile', 'I have started a new book. You are on the first page.', '새 책을 쓰기 시작했어요. 첫 장에 당신이 있어요.')
  ],
  bram: [
    says('bram', 'Welcome! Everything costs exactly what it says. I check the labels often.', '어서 와요! 값은 적힌 그대로예요. 자주 확인하거든요.'),
    says('bram', 'Wax stopples sell fast lately. Why was that again?', '요즘 밀랍 귀막이가 잘 나가요. 왜였더라?'),
    says('bram', 'I tied a string on my finger so I would remember to wish you luck. Good luck!', '행운을 빌어 주려고 손가락에 실을 묶어 뒀어요. 행운을 빌어요!'),
    says('bram', 'I remembered three prices in a row today. A personal best.', '오늘은 값을 세 개나 연달아 기억했어요. 신기록이에요.')
  ],
  isolde: [
    says('isolde', 'I read each plea twice, once for the asker and once for the one asked about.', '부탁은 두 번씩 읽어요. 부탁한 이를 위해 한 번, 찾는 이를 위해 한 번.'),
    says('isolde', 'My voice is tired. I am not stopping.', '목이 쉬었어요. 그래도 멈추지 않을 거예요.'),
    says('isolde', 'If you meet Vesper, say their name first.', '베스퍼를 만나면, 이름부터 불러 주세요.'),
    says('isolde', 'New pleas every day. It is the good kind of busy.', '날마다 새 부탁이 와요. 기분 좋게 바빠요.')
  ],
  corwen: [
    says('corwen', 'A team is only as steady as the one resting. Swap before it hurts.', '팀은 쉬고 있는 녀석만큼만 단단해. 다치기 전에 바꿔.'),
    says('corwen', 'Whispers get in through tired ears. Bring something for them.', '속삭임은 지친 귀로 들어와. 막을 걸 챙겨.'),
    says('corwen', 'Those smiling things hit nerves first. Look after the mind as well as the hide.', '그 웃는 것들은 마음부터 쳐. 몸만큼 정신도 챙겨.'),
    says('corwen', 'Still training? Good. The dark has not retired.', '아직도 단련해? 좋아. 어둠은 은퇴하지 않았으니까.')
  ]
});

// ================================================================ your companions in the square
// What your own companions say when you talk to them. {who} is their name.
export const AT_HOME = Object.freeze({
  dolmoss: [visit('I am sitting very still. This is how I rest, {name}.', '아주 가만히 앉아 있어. 이게 내가 쉬는 방법이야, {name}.'), visit('Tell me when we go down. I will go in front.', '내려갈 때 말해 줘. 내가 앞장설게.')],
  origale: [visit('The wind in the square is good today. I could fold into it.', '오늘 광장 바람이 좋아. 접혀서 타고 싶을 만큼.'), visit('{name}, I counted the lamps. All the lit ones are still lit.', '{name}, 등불을 세어 봤어. 켜진 건 아직 다 켜져 있어.')],
  patchmere: [visit('Come and sit a while. The dark can wait.', '잠깐 앉았다 가. 어둠은 좀 기다려도 돼.'), visit('You smell like your lantern, {name}. It is a nice smell.', '{name}에게서 등불 냄새가 나. 좋은 냄새야.')],
  murkglim: [visit('It is very bright up here. I am learning to like it.', '여기 위는 아주 환해. 좋아하는 법을 배우는 중이야.'), visit('If a corner is too dark, call me over.', '구석이 너무 어두우면 나를 불러.')],
  sobwing: [visit('I am not crying. This is just how the morning looks on me.', '우는 거 아니야. 아침이 나한테는 이렇게 맺혀.'), visit('Isolde reads so softly. I had to sit down.', '이졸데가 너무 나긋하게 읽어서 앉아야 했어.')],
  folioworm: [visit('Odile lets me read the old ledgers. I put them back in order.', '오딜이 옛 장부를 읽게 해 줘. 순서대로 돌려놔.'), visit('I have kept your page, {name}.', '{name}의 책장은 내가 잘 끼워 뒀어.')],
  smearling: [visit('I left a mark on the Quest Board. A small one! A tasteful one.', '의뢰 게시판에 자국을 남겼어. 작게! 점잖게!'), visit('Do you like my crown? I folded it again.', '내 왕관 어때? 다시 접었어.')],
  clatterkey: [visit('My spring is half wound. That is the comfortable amount.', '태엽이 반쯤 감겼어. 딱 편한 만큼이야.'), visit('I can keep a beat while you walk, {name}.', '{name}, 걷는 동안 박자를 맞춰 줄게.')],
  fraycoil: [visit('Corwen tried to use me as a rope. We have talked about it.', '코웬이 나를 밧줄로 쓰려고 했어. 얘기 잘 끝냈어.'), visit('It is nice to be somewhere that does not spin.', '빙빙 돌지 않는 곳에 있으니 좋아.')],
  pipetoad: [visit('The well by the square has a lovely echo. I checked it thirty times.', '광장 옆 우물은 메아리가 참 좋아. 서른 번 확인했어.'), visit('You look dry, {name}. I mean that kindly.', '{name}, 너 좀 말라 보여. 좋은 뜻이야.')],
  valvesnail: [visit('I am on my way across the square. I set off this morning.', '광장을 가로지르는 중이야. 아침에 출발했어.'), visit('When it gets bad down there, close up and wait. It works for me.', '아래에서 힘들어지면 꽁꽁 닫고 기다려. 나는 그게 통해.')],
  quillbur: [visit('Do not pat me. Or pat very carefully, {name}.', '쓰다듬지 마. 아니면 아주 조심해서 쓰다듬어, {name}.'), visit('I fixed a word on one of the pleas. Isolde said thank you.', '부탁 글 하나를 고쳐 줬어. 이졸데가 고맙대.')],
  waxwick: [visit('Bram keeps asking me to stand further from the candles.', '브램이 자꾸 촛불에서 떨어져 있으래.'), visit('I approve of today. Stamp.', '오늘은 합격. 쾅.')],
  tatterkite: [visit('Hold my string for a moment, {name}? No reason. I like it.', '{name}, 잠깐 내 줄 좀 잡아 줄래? 이유는 없어. 그냥 좋아.'), visit('The lamps make a warm draught here. I could hang on it all night.', '여기는 등불 때문에 따뜻한 바람이 올라와. 밤새 타고 있을 수 있겠어.')],
  stubbin: [visit('Your ticket, please. Only joking. You are always allowed.', '표 보여 주세요. 농담이야. 너는 언제나 통과.'), visit('I counted how often you came home, {name}. I like that number.', '{name}, 네가 몇 번 돌아왔는지 세고 있어. 그 숫자가 좋아.')],
  siltwhelk: [visit('The square is very dry. I am coping.', '광장이 너무 건조해. 그래도 견디는 중이야.'), visit('I left a trail across the square for you, {name}. Follow it home.', '{name}, 광장에 자국을 남겨 놨어. 따라오면 집이야.')],
  grateling: [visit('I sit over the well at night. Nothing climbs out on my watch.', '밤엔 우물 위에 앉아 있어. 내가 지키는 동안엔 아무것도 못 올라와.'), visit('Drop a coin through me, {name}. For luck. I will give it back.', '{name}, 나한테 동전 하나 떨어뜨려 봐. 행운이래. 돌려줄게.')],
  bindmoth: [visit('The lamps here are lovely. I am trying very hard not to fly into them.', '여기 등불이 참 예뻐. 날아들지 않으려고 무척 애쓰는 중이야.'), visit('Isolde lets me rest on the quest board. I am the quietest pin there.', '이졸데가 의뢰 게시판에서 쉬게 해 줘. 거기서 제일 조용한 압정이 나야.')],
  inkwisp: [visit('I wrote you a note, {name}. Then I flickered and it ran. It said thank you.', '{name}, 쪽지를 썼는데 일렁이다가 번져 버렸어. 고맙다고 썼었어.'), visit('Hold your hand near me. Warm, but it will not stain. I promise.', '손을 가까이 대 봐. 따뜻하지만 얼룩지진 않아. 약속해.')],
  cottonmaw: [visit('Do I look friendly? I practised in the shop window.', '나 친근해 보여? 가게 창문 앞에서 연습했어.'), visit('Squeeze me if the dark gets loud, {name}. I do not mind.', '{name}, 어둠이 시끄러워지면 날 꼭 안아. 난 괜찮아.')],
  calliopede: [visit('One, two, three, one, two, three. Sorry. I only know waltzes.', '하나, 둘, 셋, 하나, 둘, 셋. 미안. 왈츠밖에 몰라.'), visit('Every pipe of mine plays a different friend of yours, {name}.', '{name}, 내 파이프마다 네 친구 하나씩을 연주해.')]
});
