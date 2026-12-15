// All locations and expeditions are fictional. The reference links belong to each species.
const Nature = (() => {
const areas = [
 ['东非草原','非洲 · 稀树草原','金草浅滩','象群水塘','狮岩','草原通道','草场和水源之间出现了一道废弃围栏。旱季来临前，怎样让动物重新往返两地？','保留围栏，在旁边建观景台','拆除废弃围栏，连通水源','围栏还在，斑马和象群就很难沿原路去饮水。','围栏已经拆除。回到象群水塘，找找新出现的小象。'],
 ['热带雨林','南美洲 · 亚马孙雨林','绯红林缘','树冠长廊','豹溪','树冠走廊','林间小路切断了两片树冠。怎样让生活在树上的动物更容易往来？','补植本地树种，连接树冠','拓宽小路，方便游客通行','林间空隙扩大，树栖动物在树冠间移动会更困难。','树冠重新相连。回到长廊，找找在树上相伴的树懒。'],
 ['亚马孙河','南美洲 · 河流湿地','水豚湾','水獭沙洲','粉豚深潭','清澈河湾','雨后，岸边的垃圾被冲进浅湾。怎样减少水中的废弃物？','清掉岸边全部的水草','清理废弃物，恢复岸边植被','水草也是水豚的食物。清理垃圾时要保留自然植被。','浅湾重新长出了睡莲。回到沙洲，找找结伴的大水獭。']
]
const animals = [
 ['平原斑马','Equus quagga','NT','张望','低头吃草','在东非的开阔草地上，斑马常和同伴一起活动。','草是它们的主食。它们有时也会啃食叶片和嫩枝。','农田和牧场扩张会挤占草地，围栏可能阻挡迁移。','马韦尔动物园','https://www.marwell.org.uk/animals/plains-zebra/'],
 ['非洲草原象','Loxodonta africana','EN','摆鼻','卷草进食','草原象生活在草原和疏林中。象群常由一头年长的雌象带领。','长鼻能卷起青草，也能摘取树叶和果实。','象牙盗猎和栖息地丧失威胁着草原象。','世界自然基金会','https://www.worldwildlife.org/species/elephant/african-elephant/african-savanna-elephant/'],
 ['狮','Panthera leo','VU','巡视','伏地休息','狮子会在开阔草原和疏林中活动，成年雄狮常有浓密的鬃毛。','狮是群居的猫科动物。狮群里的雌狮会合作照顾幼崽。','栖息地缩小、猎物减少和人狮冲突都影响着种群。','Panthera 猫科保护组织','https://panthera.org/cat/lion'],
 ['绯红金刚鹦鹉','Ara macao','LC','栖枝','啄食','鲜红的羽毛在雨林树冠间格外醒目。它们在高树的洞里筑巢。','有力的弯喙能咬开硬壳，吃到里面的果仁和种子。','即使全球评估为无危，毁林和非法宠物贸易仍威胁局部种群。','国际鸟盟','https://datazone.birdlife.org/species/factsheet/scarlet-macaw-ara-macao'],
 ['褐喉三趾树懒','Bradypus variegatus','LC','倒挂','取食树叶','在热带森林的树冠中，它们能长时间倒挂在树枝下。毛上生长的藻类会让它们看起来有些发绿。','它们以树叶为主食，行动缓慢，能节省能量。','森林破碎化会让原本相连的树冠变得孤立。','IUCN 树懒专家组','https://xenarthrans.org/species/sloths/brown-throated-three-toed-sloth/'],
 ['美洲豹','Panthera onca','NT','巡视','休息','美洲豹常在森林和水边活动。它的许多玫瑰状斑纹中还有小黑点。','宽大的脚掌有助游泳。洪水漫进亚马孙森林时，它也能在树间游动。','森林被切割成小块，种群之间就更难往来。','Panthera 猫科保护组织','https://panthera.org/cat/jaguar'],
 ['水豚','Hydrochoerus hydrochaeris','LC','观察','吃草','水豚常成群生活在南美洲的水边，眼睛、耳朵和鼻孔都长在头部靠上方。','水豚吃草和水生植物。游泳时只要露出头顶，就能观察和呼吸。','一些地方的水豚会因为肉和毛皮遭到猎捕。','贝尔法斯特动物园','https://www.belfastcity.gov.uk/zoo/our-animals/mammals/capybara'],
 ['大水獭','Pteronura brasiliensis','EN','探头','进食','大水獭生活在南美的河流和湖泊中，喉部的浅色斑纹能帮助辨认不同个体。','它们主要吃鱼。一个家族里通常有一对亲兽和它们的后代。','河岸栖息地受损和水体污染都会影响大水獭。','IUCN 水獭专家组','https://www.otterspecialistgroup.org/otter-species/giant-otter-pteronura-brasiliensis/'],
 ['亚马孙河豚','Inia geoffrensis','EN','浮出水面','下潜','这种淡水鲸类又叫粉红河豚，生活在亚马孙河和奥里诺科河流域。','河豚用肺呼吸，要定期浮出水面换气。涨水时它们还能游进被水淹没的森林。','水坝会分隔河豚的栖息水域，河湖污染也威胁它们的生存。','世界自然基金会','https://www.worldwildlife.org/species/amazon-river-dolphin']
]
const status = {LC:['无危','#347855'],NT:['近危','#887024'],VU:['易危','#b7571a'],EN:['濒危','#b63c2e']}
return {areas,animals,status}
})()
if (typeof module !== 'undefined') module.exports = Nature
