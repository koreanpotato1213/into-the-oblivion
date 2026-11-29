// Story lines, in Korean and English. Placeholders: {name} the Keeper, {who} the requester.
// speaker: 'narrator' | 'requester' | 'voice' (something in the dark).
// Unsettling, never graphic. (The full story arrives in its own phase.)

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
      line('narrator', 'By the time you reach the Threshold, a second lantern mark is already on the stair, going down.', '문턱에 닿았을 때는, 내려가는 계단에 이미 또 하나의 자국이 나 있다.'),
      line('voice', 'Come and find it. Come and find it. What was it again?', '와서 찾아. 와서 찾아. 그런데 뭐였더라?'),
      line('narrator', 'At the Plea Post, one request has no name on it any more.', '부탁의 기둥에 붙은 부탁 하나에, 이제 이름이 없다.')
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
  ])
});

// Which scene a failed job plays: fixed by the job's number.
export const takenScene = (job) => TAKEN[job.type][job.id % TAKEN[job.type].length];