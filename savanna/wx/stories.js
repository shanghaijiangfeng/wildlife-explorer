// Core IDs 0–8 stay unchanged so existing photos remain valid. Family sets use
// representative species of related lineages, not every species within each clade.
const WildStories=(()=>{
const extra=[
 ['岩蹄兔','Procavia capensis','LC','晒太阳','啃草','在非洲和阿拉伯半岛的岩地上，岩蹄兔常藏身石缝，成群晒太阳。','足底柔软，能贴紧岩面。它吃草和叶子，却与大象有共同的远祖。','全球评估为无危。保留能藏身的岩缝，才能留住当地的小群体。','马韦尔动物园','https://www.marwell.org.uk/animals/rock-hyrax/'],
 ['冠豪猪','Hystrix cristata','LC','嗅探','竖刺','从非洲到意大利都能见到冠豪猪。它常在夜间出门，寻找根和块茎。','受到威胁时，它会竖起长刺，让身体看起来更大。刺是特化的毛。','全球无危。一些地方会因获取肉食或保护作物而猎捕豪猪。','动物多样性网','https://animaldiversity.org/accounts/Hystrix_cristata/'],
 ['南美貘','Tapirus terrestris','VU','嗅闻','吃果实','从亚马孙低地雨林到河岸林都能发现南美貘。鼻子和上唇连成一截短鼻。','灵活的短鼻能抓取嫩叶。吞下果实后，它会把一些种子带到远方。','森林被砍伐，道路切断活动路径，猎捕和车辆撞击也使种群减少。','IUCN 貘专家组','https://tapirs.org/wp-content/uploads/2017/03/Tapir-Press-Kit-English.pdf#page=8'],
 ['大食蚁兽','Myrmecophaga tridactyla','VU','循迹','舔食','大食蚁兽在中南美洲的草原和森林里活动。身后拖着一条蓬松的大尾巴。','它用前爪挖开蚁巢，再把细长的舌头伸进去，舔食蚂蚁和白蚁。','草原和森林消失，加上火灾和车辆撞击，令种群下降。','IUCN 食蚁兽专家组','https://xenarthrans.org/species/anteaters/anteaters-giant-anteater/'],
 ['蓝黄金刚鹦鹉','Ara ararauna','LC','栖枝','啄食','南美的河岸林和棕榈沼泽里，一抹亮蓝色可能就是它的背和翅膀。','它用弯喙咬开种子和坚果。在秘鲁，一些种群会利用枯死的棕榈树筑巢。','全球无危。当地的巢树消失或雏鸟被盗取，都可能使繁殖更加困难。','国际鸟盟','https://datazone.birdlife.org/species/factsheet/blue-and-yellow-macaw-ara-ararauna'],
 ['土库河豚','Sotalia fluviatilis','EN','换气','跃水','亚马孙水系的这种小型海豚背部呈蓝灰色，背鳍低矮，轮廓像三角形。','它在河道里追逐鱼群，有时会跃出水面。它和粉红色的亚马孙河豚分属不同科。','缠入渔网会让它无法浮出水面呼吸。水坝和水体污染也威胁着它。','河豚保护资料库','https://www.riverdolphins.org/river-dolphins-worldwide/tucuxi/']
]
const times=['白昼','黄昏','晨曦','夜晚']
const places=['暖石坡','洞口草地','落果林','白蚁丘','棕榈湾','河流交汇口']
// Slots on the extended trail. Time windows are part of the fictional expedition.
const hours=[2,1,1,0,2,0]
const hints=[
 '金草浅滩上，黑白条纹在草丛中移动。','水塘边有一行圆形的大脚印。','岩石尽头，草丛里露出一圈鬃毛。',
 '林缘有几片火红的长羽。','抬头看树枝下倒挂的毛团。','小溪旁有带斑纹的猫科动物。',
 '水边的草叶被一排大门牙啃过。','沙洲旁的褐色身影有一块浅色喉斑。','深潭里闪过一道粉色的背影。',
 '暖石坡，一团圆滚滚的小影子在晒太阳。','洞口草地里落了一根黑白相间的长刺。','落果林里，有谁用短鼻子卷起了果子？',
 '白蚁丘旁，一条扫帚般的大尾巴掠过。','棕榈湾有一片蓝色飞羽。','河流交汇口，留意蓝灰色的三角背鳍。'
]
const books=[
 {name:'奇蹄目',title:'草原和密林的蹄印',ids:[0,11],color:'#9c592d',
 arc:[
 ['一只脚的秘密','斑马只靠一根脚趾着地，貘的前脚却有四趾。仔细看，它们都把重量压在第三趾附近。印度出土的五千多万年前的化石，为追寻奇蹄类的起源提供了线索。','https://www.nature.com/articles/ncomms6570'],
 ['白令海峡曾经是路','想象北美和亚洲之间铺开一条陆桥。马属的祖先曾沿它进入亚洲，后代又扩散到非洲。今天，斑马在非洲吃草，远亲南美貘穿行于南美密林。','https://nebraskapublicmedia.org/en/series-media/non-series-video/wild-horses-an-american-romance-50000158/origins-of-the-horse/'],
 ['变窄的路','平原斑马近危，南美貘易危。围栏会挡住斑马去水源的路。森林被公路分开，貘去另一片林地找果实时，也可能被车撞到。让栖息地重新连起来，两种动物都能受益。']],
 question:'道路切开了两片林地，怎样帮助貘继续往返？',choices:['在常用路径建动物通道','把林间的小路全部封死'],answer:0,clue:'想想它要怎样安全到达另一片森林。'},
 {name:'非洲兽类',title:'巨象的小亲戚',ids:[1,9],color:'#626287',
 arc:[
 ['一大一小的远亲','岩蹄兔看起来像一只胖乎乎的小鼠。比对遗传信息，科学家却把它和象、海牛放在同一个亲缘分支上。它们的远祖曾在非洲漫长演化。','https://pubmed.ncbi.nlm.nih.gov/17329227/'],
 ['走出非洲的象亲','约六千万年前，非洲已经有了早期长鼻类。后来，一些分支走进欧亚大陆，甚至抵达美洲。冰原上的猛犸象，就是这场漫长扩散留下的足迹之一。','https://www.nhm.ac.uk/discover/news/2021/july/the-rise-and-fall-of-elephant-ancestors.html'],
 ['象牙的代价','岩蹄兔目前无危，非洲草原象却已濒危。象牙盗猎让大象丧生，农田和道路又切开了象群的活动范围。曾经遍布多洲的家族，如今只有少数长鼻类物种仍在生活。','https://iucn.org/news/species/202103/african-elephant-species-now-endangered-and-critically-endangered-iucn-red-list']],
 question:'同属一个演化分支，能推断两者濒危程度一样吗？',choices:['可以，同一分支风险相同','要分别评估种群和威胁'],answer:1,clue:'回想象牙盗猎会影响这两种动物中的哪一种。'},
 {name:'食肉目',title:'猫爪与水獭的脚蹼',ids:[2,5,7],color:'#965637',
 arc:[
 ['同一棵树的两根枝条','食肉目的祖先究竟长什么样，化石还没给出完整答案。我们能追到两条早期分支。猫型类在欧亚大陆早期分化，犬型类则在北美洲分化。大水獭就属于后者。','https://academic.oup.com/book/46142/chapter-abstract/404725248'],
 ['陆桥一开，南下美洲','海面和大陆不断变化，有些地方曾露出陆桥。南北美洲连通后，不少北方食肉目动物向南扩散。今天，南美雨林里有美洲豹，河道里则有善于潜水的大水獭。','https://academic.oup.com/book/46142/chapter-abstract/404725248'],
 ['同一张地图，三种风险','狮是易危物种，美洲豹近危，大水獭濒危。狮会因捕食家畜而遭到报复，美洲豹需要连片森林。对以鱼为食的大水獭，还得关心水质和河岸。']],
 question:'想同时帮助美洲豹和大水獭，你会保护哪片区域？',choices:['只保留一块孤立的草坪','连片森林和干净的河岸'],answer:1,clue:'一位住在森林里，一位离不开鱼和水。'},
 {name:'鹦形目',title:'古大陆上的彩羽',ids:[3,13],color:'#1d706d',
 arc:[
 ['北方也有鹦鹉化石','在今天的欧洲，古生物学家找到了始新世的鹦鹉早期近亲。现在不少鹦鹉却住在南半球。只看一块化石，还不能确定现代鹦鹉的老家。','https://pmc.ncbi.nlm.nih.gov/articles/PMC5095204/'],
 ['大陆漂远以后','一种研究假说把鹦鹉的早期分化与南方古大陆的分裂联系起来。不同支系逐渐在南美和澳大拉西亚各自演化。你拍到的两种金刚鹦鹉都来自南美这一边。','https://onlinelibrary.wiley.com/doi/full/10.1111/jbi.14466'],
 ['一棵枯树的价值','两种金刚鹦鹉在全球都属无危，但局部种群仍可能消失。蓝黄金刚鹦鹉会在枯棕榈树上筑巢。失去巢树，再加上雏鸟被人盗走，下一代就很难接上。','https://vetmed.tamu.edu/macawproject/wp-content/uploads/sites/45/2019/03/brightsmith_2006_afa_natural_history_and_conservation_of_byma.pdf']],
 question:'棕榈林里有几棵带洞的枯树，你会怎样处理？',choices:['先查巢洞，保留合适巢树','一律用幼树替换'],answer:0,clue:'幼树还没有长出能安放鸟巢的洞。'},
 {name:'有毛目',title:'从地面到树冠',ids:[4,12],color:'#637737',
 arc:[
 ['两种长爪','看树枝上那双钩爪，再看蚁丘旁那双掘土的爪子。遗传研究把树懒和食蚁兽归到了有毛目。它们的祖先在南美洲漫长演化，后代走向了两种很不同的生活。','https://pmc.ncbi.nlm.nih.gov/articles/PMC1088784/'],
 ['树懒曾大步北上','有些古代树懒生活在地面，体形远大于今天的树懒。南北美洲动物大交流期间，地懒的不同支系向北扩散。曾有大块头在北美陆地上找植物吃。','https://flmnhbulletin.com/index.php/flmnh/article/view/flmnh-vol45-no4-pp313-334'],
 ['脚下和头顶的断点','大食蚁兽被评为易危。草原火灾和公路上的车辆都可能让它们丧生。褐喉三趾树懒在全球仍属无危，头顶相连的树冠一旦被砍断，移动也会变难。']],
 question:'想给这两种动物保留移动路线，要观察哪里？',choices:['只看树冠的高度','地面通道和树冠的连接'],answer:1,clue:'有一种动物要在地面寻找食物。'},
 {name:'啮齿目',title:'横渡大洋的小旅客',ids:[6,10],color:'#985638',
 arc:[
 ['藏在牙齿里的身世','水豚和冠豪猪都靠不断生长的门牙啃食。在秘鲁亚马孙地区，研究者找到了约四千万年前的小型啮齿动物化石。牙齿上的细节指向遥远的非洲。','https://pubmed.ncbi.nlm.nih.gov/21993503/'],
 ['南美还是孤岛时','那时南美和非洲已经分离。研究支持水豚所属支系的远祖从非洲跨海而来，怎样渡海仍有待考证。到达南美后，后代逐渐分化，今天的水豚也在其中。','https://pmc.ncbi.nlm.nih.gov/articles/PMC3282368/'],
 ['常见的动物也需要家','水豚和冠豪猪全球都属无危。水豚靠近湿地生活，有些地方会为肉和皮猎捕它们。豪猪在农田觅食时可能与人冲突。全球风险低，仍然可能在一地减少。']],
 question:'一个河湾里的水豚变少了，这说明了什么？',choices:['值得调查当地水岸和猎捕情况','全球水豚一定已经濒危'],answer:0,clue:'这个河湾只占水豚全部分布区的一小块。'},
 {name:'鲸类',title:'从陆地游回大河',ids:[8,14],color:'#336d8c',
 arc:[
 ['会走路的祖先','五千多万年前，鲸类的祖先还是陆地上的哺乳动物。沿着化石记录往后看，前肢逐渐变成鳍状肢，后肢缩小。直到今天，鲸类依然用肺呼吸。','https://ocean.si.edu/ocean-life/marine-mammals/whales'],
 ['两条支流相遇','鲸类在海洋中分化，有些分支又进入淡水。亚马孙河里，粉色的亚马孙河豚属于亚河豚科，蓝灰色的土库河豚属于海豚科。它们在同一条河中相遇，亲缘却不算近。','https://www.riverdolphins.org/river-dolphins-worldwide/tucuxi/'],
 ['回到水面的路','你拍到的两种河豚都已濒危。水坝能把相连的河段分开，污染也会影响它们。土库河豚如果缠入渔网，可能连上浮换气的机会都失去。','https://iucn.org/news/species/202012/european-bison-recovering-31-species-declared-extinct-iucn-red-list']],
 question:'为什么被渔网缠住的河豚会在水里窒息？',choices:['它只能在岸上呼吸','它需要浮出水面用肺换气'],answer:1,clue:'看看你拍到的换气动作。'}
]
return {extra,books,times,places,hours,hints}
})()
if(typeof module!=='undefined')module.exports=WildStories
