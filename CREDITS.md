# Авторы и источники / Credits

## Что сделано для этой игры

Код, правила, карты, эффекты, иконки, шрифт и тексты сделаны специально для Science Arena.

**Герои** (Пифагор, Ньютон, химик и биолог: файлы `art/hero_*.png`) нарисованы вручную художником нашей команды.
Им же нарисованы заставки всех четырёх ульт (`art/ult_*.png`) и манекен (`art/dummy.png`).
Портреты для ульт собраны из его же рисунков. Остальные картинки рисуются скриптами из `tools/art/`, музыка и звуки собираются скриптами из `tools/audio/`.

## Помощь ИИ

В работе использовался ИИ-ассистент Claude (Anthropic): код, генерация пиксельной графики, тексты, проверки и отладка.
Идея, решения по механикам и отбор результата за авторами.

## Чужие материалы (все CC0, общественное достояние)

Лицензия CC0 разрешает любое использование без указания автора. Мы всё равно говорим спасибо.

### Музыка

Музыка написана специально для этой игры: ноты записаны кодом (`tools/audio/make_music.py`, `fights.py`, `stingers.py`)
ИИ-ассистентом Claude, без сервисов, которые генерируют музыку. Играет «оркестр» из записей настоящих инструментов (таблица ниже).
Чужих мелодий нет. Общий мотив ре, соль, ля, ре взят из легенды о молотах Пифагора: веса 12, 9, 8, 6.

| Где звучит | Пьеса | Файл |
|---|---|---|
| Меню, зал книг, итоги, учебник | Hall of Books | `audio/music/menu.ogg` |
| Лаборатория, обучение | Two Minutes | `audio/music/lab.ogg` |
| Арены «Литейный цех» и «Обсерватория» | Four Hammers | `arena.ogg`, у кого-то мало здоровья: `arena_tense.ogg` |
| Арены «Ночная лаборатория» и «Теплица» | Bones and Chalk | `arena2.ogg`, у кого-то мало здоровья: `arena2_tense.ogg` |

| Библиотека инструментов | Авторы | Ссылка (лицензия CC0 1.0 в файле LICENSE) |
|---|---|---|
| VSCO 2 Community Edition | Versilian Studios: Sam Gossner, Simon Dalzell, Elan Hickler | https://github.com/sgossner/VSCO-2-CE |
| Versilian Community Sample Library | Versilian Studios | https://github.com/sgossner/VCSL |
| Virtuosity Drums | Versilian Studios и Karoryfer Samples, барабанщик Austin McMahon | https://github.com/sfzinstruments/virtuosity_drums |
| Meatbass | Karoryfer Samples | https://github.com/sfzinstruments/karoryfer.meatbass |
| Growlybass | Karoryfer Samples | https://github.com/sfzinstruments/karoryfer.growlybass |

### Звуки

Каждый звук собран из записей: их обрезали, смешали и выровняли по громкости (`tools/audio/make_sfx.py`). Синтезатора нет.
Удары барабанов, гонгов, колокольчиков и отдельные ноты взяты из библиотек выше.

| Набор | Автор | Ссылка (лицензия CC0 на странице) |
|---|---|---|
| 50 RPG sound effects | Kenney | https://opengameart.org/content/50-rpg-sound-effects |
| 80 CC0 RPG SFX | rubberduck | https://opengameart.org/content/80-cc0-rpg-sfx |
| 75 CC0 breaking / falling / hit SFX | rubberduck | https://opengameart.org/content/75-cc0-breaking-falling-hit-sfx |
| Book flip sounds | Voltiment555 | https://opengameart.org/content/book-flip-sounds |

Записи с Freesound, все CC0 1.0 (https://creativecommons.org/publicdomain/zero/1.0/):

| Запись | Автор | Ссылка |
|---|---|---|
| bullet ricochet.wav | aust_paul | https://freesound.org/people/aust_paul/sounds/30932/ |
| ContinuousSpark.wav | BMacZero | https://freesound.org/people/BMacZero/sounds/94128/ |
| Spark.wav | BMacZero | https://freesound.org/people/BMacZero/sounds/94132/ |
| wood breaking.aiff | SoundCollectah | https://freesound.org/people/SoundCollectah/sounds/109359/ |
| Ice Cube Tray Crack.wav | lmbubec | https://freesound.org/people/lmbubec/sounds/119452/ |
| Crack of branch 3.wav | deleted_user_2104797 | https://freesound.org/people/deleted_user_2104797/sounds/164472/ |
| coin1.wav | Skirox | https://freesound.org/people/Skirox/sounds/167565/ |
| coin flip.wav | Raventhornn | https://freesound.org/people/Raventhornn/sounds/181189/ |
| Blowgun | pfranzen | https://freesound.org/people/pfranzen/sounds/187707/ |
| Spark | elliott.klein | https://freesound.org/people/elliott.klein/sounds/189630/ |
| chiavistello.wav | gzooropa | https://freesound.org/people/gzooropa/sounds/191095/ |
| Acid Bubbling.wav | spookymodem | https://freesound.org/people/spookymodem/sounds/202094/ |
| Pop sound | deraj | https://freesound.org/people/deraj/sounds/202230/ |
| Pen Clicks.aif | pastelpastel | https://freesound.org/people/pastelpastel/sounds/204054/ |
| Short Explosion.wav | animationIsaac | https://freesound.org/people/animationIsaac/sounds/207322/ |
| 20131209_writing on a blackboard_OlympusLS10_xy.wav | Soundscape_Leuphana | https://freesound.org/people/Soundscape_Leuphana/sounds/210319/ |
| assymetric_tick.wav | Diboz | https://freesound.org/people/Diboz/sounds/211203/ |
| Spray Bottle | OwlStorm | https://freesound.org/people/OwlStorm/sounds/212178/ |
| squishy oobleck goo | AlaskaRobotics | https://freesound.org/people/AlaskaRobotics/sounds/221089/ |
| Glass Break | unfa | https://freesound.org/people/unfa/sounds/221528/ |
| Writing on black board 3 | ta8keiteasy | https://freesound.org/people/ta8keiteasy/sounds/231452/ |
| Realistic Punch | JewTwinz | https://freesound.org/people/JewTwinz/sounds/244513/ |
| Metronome.wav | Druminfected | https://freesound.org/people/Druminfected/sounds/250552/ |
| Ice Crack 1 | j_p_higgins | https://freesound.org/people/j_p_higgins/sounds/262635/ |
| pen stroke.mp3 | sirrealist2 | https://freesound.org/people/sirrealist2/sounds/278193/ |
| Switch Flip #1 | IanStarGem | https://freesound.org/people/IanStarGem/sounds/278205/ |
| Stick Snap 1.wav | worthahep88 | https://freesound.org/people/worthahep88/sounds/319231/ |
| small-shot-glass-breaking.wav | joshs | https://freesound.org/people/joshs/sounds/320167/ |
| Beast Snarling | Christopherderp | https://freesound.org/people/Christopherderp/sounds/342204/ |
| Ice cracking | timbreknight | https://freesound.org/people/timbreknight/sounds/342546/ |
| PUNCH-BOXING-02.wav | newagesoup | https://freesound.org/people/newagesoup/sounds/348243/ |
| Woosh (stick swung in the air) | Dalesome | https://freesound.org/people/Dalesome/sounds/352719/ |
| Match Lighting Candle | devilqube | https://freesound.org/people/devilqube/sounds/370362/ |
| Iron Hits.wav | Mrthenoronha | https://freesound.org/people/Mrthenoronha/sounds/371353/ |
| School bell.wav | deleted_user_7020630 | https://freesound.org/people/deleted_user_7020630/sounds/378394/ |
| Soda Fizzing.wav | kaydinhamby | https://freesound.org/people/kaydinhamby/sounds/382634/ |
| book hits floor.wav | buzbe20 | https://freesound.org/people/buzbe20/sounds/389757/ |
| Welding_Electric Sparks.wav | weaveofkev | https://freesound.org/people/weaveofkev/sounds/396240/ |
| Monster Roar 2.wav | quadraslayer | https://freesound.org/people/quadraslayer/sounds/398908/ |
| metallic - metal pipe - gate made of metal pipes - single hit 01.wav | Anthousai | https://freesound.org/people/Anthousai/sounds/399247/ |
| Staple Gun.wav | PappaBert | https://freesound.org/people/PappaBert/sounds/400117/ |
| Cup and Straw Bubbles | instantchow | https://freesound.org/people/instantchow/sounds/403970/ |
| Hissing Sound.wav | Yin_Yang_Jake007 | https://freesound.org/people/Yin_Yang_Jake007/sounds/406089/ |
| Bees swarming | Frederik_Sunne | https://freesound.org/people/Frederik_Sunne/sounds/421726/ |
| Bubbling | pillwave | https://freesound.org/people/pillwave/sounds/423959/ |
| Whoosh #1 | Kinoton | https://freesound.org/people/Kinoton/sounds/427823/ |
| Latex Gloves Box Pull Glove Out | leonelmail | https://freesound.org/people/leonelmail/sounds/429404/ |
| Slime 28.wav | Archos | https://freesound.org/people/Archos/sounds/433839/ |
| Crunching Celery.mp3 | Yin_Yang_Jake007 | https://freesound.org/people/Yin_Yang_Jake007/sounds/435357/ |
| big boom | SamsterBirdies | https://freesound.org/people/SamsterBirdies/sounds/435695/ |
| Soda Pour | pillwave | https://freesound.org/people/pillwave/sounds/436008/ |
| Matches burning_01.WAV | Leandri140029 | https://freesound.org/people/Leandri140029/sounds/437547/ |
| Mud Splat | Breviceps | https://freesound.org/people/Breviceps/sounds/445109/ |
| So slimy! | Breviceps | https://freesound.org/people/Breviceps/sounds/445968/ |
| Step on a slug (Splat!) 1 | Breviceps | https://freesound.org/people/Breviceps/sounds/447929/ |
| Step on a slug (Splat!) 2 | Breviceps | https://freesound.org/people/Breviceps/sounds/447930/ |
| cannon.mp3 | Kneeling | https://freesound.org/people/Kneeling/sounds/448002/ |
| es-stamp.wav | eddies2000 | https://freesound.org/people/eddies2000/sounds/448474/ |
| Syringe plunger multiple pop.m4a | Coniela | https://freesound.org/people/Coniela/sounds/458424/ |
| Footsteps while running on wood | florianreichelt | https://freesound.org/people/florianreichelt/sounds/459965/ |
| Glass Breaking | AlterKartoffelsack | https://freesound.org/people/AlterKartoffelsack/sounds/465946/ |
| traditional stamp.wav | I.fekry | https://freesound.org/people/I.fekry/sounds/470710/ |
| Metallic latch release.wav | Crinkem | https://freesound.org/people/Crinkem/sounds/481789/ |
| Book Drop - 10 | SpaceJoe | https://freesound.org/people/SpaceJoe/sounds/484906/ |
| Fast Page Turn - 6 | SpaceJoe | https://freesound.org/people/SpaceJoe/sounds/484912/ |
| Blow Dart | Crinkem | https://freesound.org/people/Crinkem/sounds/492027/ |
| Foley_Clothes_Jacket_Whoosh_Sequence_Stereo.wav | Nox_Sound | https://freesound.org/people/Nox_Sound/sounds/495390/ |
| Face Punch, Body Impact, 4x | Kinoton | https://freesound.org/people/Kinoton/sounds/503277/ |
| boing-oing-oing-oing.m4a | juicyarmstrong | https://freesound.org/people/juicyarmstrong/sounds/505692/ |
| Coin dropped on table 5 | HoseNoseSounds | https://freesound.org/people/HoseNoseSounds/sounds/510735/ |
| Staple gun 2 | jameswrowles | https://freesound.org/people/jameswrowles/sounds/516613/ |
| Windowcleaner Spray 02 | Rudmer_Rotteveel | https://freesound.org/people/Rudmer_Rotteveel/sounds/536410/ |
| Smash.ogg | egomassive | https://freesound.org/people/egomassive/sounds/536777/ |
| Punching Bag.wav | aidansamuel | https://freesound.org/people/aidansamuel/sounds/540131/ |
| rubber snap.mp3 | DuranBurrus | https://freesound.org/people/DuranBurrus/sounds/547666/ |
| Gravel Stone Dirt Debris Falling Small 1 13 | Sheyvan | https://freesound.org/people/Sheyvan/sounds/569746/ |
| book_snap_shut.wav | j1987 | https://freesound.org/people/j1987/sounds/573198/ |
| explosion_big_01.ogg | derplayer | https://freesound.org/people/derplayer/sounds/587194/ |
| Chalk writing on board.mp3 | mrrap4food | https://freesound.org/people/mrrap4food/sounds/619018/ |
| PHONE BOOK PAGES.wav | trexlasso | https://freesound.org/people/trexlasso/sounds/630003/ |
| pencil snap break wood crack fruit stem branch twig.flac | kyles | https://freesound.org/people/kyles/sounds/637746/ |
| rope leathery creaking.wav | vestibule-door | https://freesound.org/people/vestibule-door/sounds/664929/ |
| Stretch - Short | NearTheAtmoshphere | https://freesound.org/people/NearTheAtmoshphere/sounds/676988/ |
| Woosh | florianreichelt | https://freesound.org/people/florianreichelt/sounds/683096/ |
| BodyHit1.wav | Shakedown_M | https://freesound.org/people/Shakedown_M/sounds/685204/ |
| Coin Flip | EricsSoundschmiede | https://freesound.org/people/EricsSoundschmiede/sounds/709261/ |
| 50Hz  electrical mains hum | chungus43A | https://freesound.org/people/chungus43A/sounds/733736/ |
| Explosion Pine Forest 200m | modusmogulus | https://freesound.org/people/modusmogulus/sounds/734094/ |
| Single Medium-Length Wind-up | horraceradishh | https://freesound.org/people/horraceradishh/sounds/734580/ |
| Syringe Pop | Chaos-Kid | https://freesound.org/people/Chaos-Kid/sounds/740045/ |
| coin flip | MrGungus | https://freesound.org/people/MrGungus/sounds/766544/ |
| Real explosion recording (new year's eve, no effects) | modusmogulus | https://freesound.org/people/modusmogulus/sounds/784163/ |
| Ballpoint Pen Switch | Filmscore | https://freesound.org/people/Filmscore/sounds/828779/ |
| Electrical Discharge of the Capacitor of the Amplifier when Turned Off | bassimat | https://freesound.org/people/bassimat/sounds/831913/ |
| Loud Firewords Bang Cut Off | qubodup | https://freesound.org/people/qubodup/sounds/840510/ |
| Test Tube pluck (Bb) | robni7 | https://freesound.org/people/robni7/sounds/857650/ |

### Фоновые звуки мест (`audio/ambience`)

Сведены из этих записей, все CC0:

| Запись | Автор | Ссылка |
|---|---|---|
| Grandfather clock.wav | Ryding | https://freesound.org/people/Ryding/sounds/125968/ |
| Wood_Creeks.aif | crcavol | https://freesound.org/people/crcavol/sounds/154655/ |
| old attic wind.wav | Yuval | https://freesound.org/people/Yuval/sounds/187292/ |
| boiling-water.wav | radwoc | https://freesound.org/people/radwoc/sounds/256788/ |
| Bubbling beaker.wav | Melthurian | https://freesound.org/people/Melthurian/sounds/319384/ |
| Room Tone, Soft Ventilation | Kinoton | https://freesound.org/people/Kinoton/sounds/393574/ |
| Crackling Fire | samarobryn | https://freesound.org/people/samarobryn/sounds/414767/ |
| room tone large room church basement heavy deep ventilation or furnace hum.flac | kyles | https://freesound.org/people/kyles/sounds/451924/ |
| suburban_ambience_windy_distant_traffic_rustles_town_city_nature_reserve.wav | nickmaysoundmusic | https://freesound.org/people/nickmaysoundmusic/sounds/460114/ |
| PagesTurning.wav | shelbyshark | https://freesound.org/people/shelbyshark/sounds/482712/ |
| Water Droplets | Legnalegna55 | https://freesound.org/people/Legnalegna55/sounds/543649/ |
| AMB_Wind_Howling_empty Church close to window_48kHz.wav | Tonmeister88 | https://freesound.org/people/Tonmeister88/sounds/557380/ |
| low_machine_hum.wav | Foxicity | https://freesound.org/people/Foxicity/sounds/587617/ |
| room tone medium quiet library carpeted empty with heavy building ambience +distant sounds.flac | kyles | https://freesound.org/people/kyles/sounds/635727/ |
| Crickets and Wind Through Trees at Night | PKCubed | https://freesound.org/people/PKCubed/sounds/826093/ |

### Графика зала книг
| Что | Автор | Ссылка |
|---|---|---|
| Pixel art bookcase | bonzille | https://opengameart.org/content/pixel-art-bookcase |
| Bookshelf | AlejandroHaibi | https://opengameart.org/content/bookshelf-3 |
| Candles, oil lamp and eye with varied stands | vk | https://opengameart.org/content/candles-oil-lamp-and-eye-with-varied-stands |
| Portals | LetargicDev | https://opengameart.org/content/portals |
| CC0 book icons | 7soul1, AntumDeluge | https://opengameart.org/content/cc0-book-icons |

## Браузерная версия

PeerJS 1.5.5, лицензия MIT, Copyright (c) 2015 Michelle Bu and Eric Zhang, https://peerjs.com.
Через открытый сервер PeerJS два браузера находят друг друга по коду комнаты, игра идёт между ними напрямую.

## Движок

Сделано на Godot Engine 4.8, https://godotengine.org/license (лицензия MIT).
Copyright (c) 2014-present Godot Engine contributors. Copyright (c) 2007-2014 Juan Linietsky, Ariel Manzur.
