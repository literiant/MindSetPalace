/* 思维宫殿 · 数据模型：维度 / 层级 / 主线 / 绑定时机 / 元轴 */
window.MP = window.MP || {};
(function (M) {
  /* 五个观察维度：一个概念主要在回答「谁的问题」 */
  M.DIMS = [
    { id: 'human', n: '人的思维', e: 'Human Intent', hue: '#FFC24B', desc: '我要解决什么问题？怎么理解、怎么拆解、怎么建模' },
    { id: 'build', n: '程序构造', e: 'Program Construction', hue: '#C264FF', desc: '语言给了我哪些机制？我用它们把想法搭成程序' },
    { id: 'machine', n: '机器执行', e: 'Machine Execution', hue: '#22D3EE', desc: '代码怎样变成指令，在 CPU 和操作系统上真正跑起来' },
    { id: 'collab', n: '人的协作', e: 'Human Collaboration', hue: '#A3E635', desc: '一群人怎样长期维护、修改、演进同一个系统' },
    { id: 'learn', n: '学习搜索', e: 'Learning & Search', hue: '#FF3B4E', desc: '不手写规则，让机器从数据里自己学出规律' }
  ];

  M.LAYERS = [
    { id: 0, code: 'L0', n: '问题与计算思维', e: 'Computational Thinking', dim: 'human', hue: '#FFC24B', q: '现实问题如何变成可计算的问题？', domains: ['问题建模', '抽象建模', '分解与组合', '算法设计', '复杂度分析', '计算模型'] },
    { id: 1, code: 'L1', n: '编程范式', e: 'Programming Paradigms', dim: 'human', hue: '#FF8A3D', q: '用什么方式组织计算与意图？', domains: ['命令式', '声明式', '其他组织方式'] },
    { id: 2, code: 'L2', n: '设计原则与抽象', e: 'Design Principles', dim: 'human', hue: '#FF4D8D', q: '如何让结构可理解、可改、可测？', domains: ['抽象思想', '设计原则', '设计模式', '依赖管理'] },
    { id: 3, code: 'L3', n: '程序设计技术', e: 'Programming Techniques', dim: 'build', hue: '#C264FF', q: '如何用机制达成某个设计目标？', domains: ['抽象与多态', '泛型与编译期', '生命周期', '内存与资源', '复用与组合', '接口隔离', '函数与行为', '并发与异步', '错误处理', '性能优化'] },
    { id: 4, code: 'L4', n: '类型系统与语言机制', e: 'Type System & Mechanisms', dim: 'build', hue: '#8B7BFF', q: '语言给了什么能力，规则与限制是什么？', domains: ['类型系统', 'C++ 机制', 'C# 机制', '执行相关机制'] },
    { id: 5, code: 'L5', n: '语法与标准库', e: 'Syntax & Standard Library', dim: 'build', hue: '#5B8CFF', q: '日常直接接触的表达式与 API', domains: ['语言语法', 'C++ 标准库', 'C# 生态'] },
    { id: 6, code: 'L6', n: '编译、链接与构建', e: 'Compilation & Build', dim: 'machine', hue: '#2FB6FF', q: '源码如何变成可执行物？', domains: ['编译流水线', '链接与契约', '构建系统', '托管编译'] },
    { id: 7, code: 'L7', n: '运行时与执行模型', e: 'Runtime & Execution', dim: 'machine', hue: '#22D3EE', q: '启动之后机器和运行时做了什么？', domains: ['内存模型', '对象模型', '函数调用', '内存管理', '执行优化', '并发运行时'] },
    { id: 8, code: 'L8', n: '操作系统与体系结构', e: 'OS & Architecture', dim: 'machine', hue: '#35E0A1', q: '程序赖以存在的机器环境是什么？', domains: ['操作系统', '体系结构', '存储层级'] },
    { id: 9, code: 'L9', n: '软件工程与系统架构', e: 'Engineering & Architecture', dim: 'collab', hue: '#A3E635', q: '一群人如何长期维护一个系统？', domains: ['软件工程', '软件架构', '分布式系统', '系统演进'] },
    { id: 10, code: 'L10', n: '学习与智能系统', e: 'Learning & Intelligence', dim: 'learn', hue: '#FF3B4E', q: '不写规则，如何让机器搜出规则？', domains: ['表示学习', '目标与损失', '优化与搜索', '泛化与容量', '概率与不确定性', '学习系统工程'] }
  ];

  /* 七条横向主线：同一个主题在十一层里反复出现 */
  M.THREADS = [
    { id: 'type', n: '类型与抽象', e: 'Type & Abstraction', hue: '#C264FF', q: '数据长什么样、能对它做哪些操作' },
    { id: 'mem', n: '内存与生命周期', e: 'Memory & Lifetime', hue: '#FF8A3D', q: '对象从创建到销毁，谁负责管它的内存' },
    { id: 'exec', n: '执行与控制流', e: 'Execution & Control', hue: '#2FB6FF', q: '程序按什么顺序执行、遇到条件或事件怎么走' },
    { id: 'data', n: '数据与算法', e: 'Data & Algorithm', hue: '#FFC24B', q: '怎样组织和处理数据，才能算得对、算得快' },
    { id: 'safe', n: '可靠性与安全', e: 'Reliability & Safety', hue: '#35E0A1', q: '怎样少出错、出错后怎样不造成大事故' },
    { id: 'perf', n: '性能与优化', e: 'Performance', hue: '#FF4D8D', q: '同样的结果，怎样跑得更快、更省内存和资源' },
    { id: 'prob', n: '不确定性与泛化', e: 'Uncertainty', hue: '#FF3B4E', q: '信息不全、没有标准答案时，怎样做出可信的判断', isNew: true }
  ];

  /* 绑定时机：决定越早，越快但越死板；越晚，越灵活但越贵 */
  M.BINDS = [
    { id: 'code', n: '写码时', hue: '#F5EFE6', desc: '写代码的人直接写死：最快，但想改就得改代码' },
    { id: 'compile', n: '编译期', hue: '#FFC24B', desc: '编译时定下来（如模板）：运行时零开销，代价是编译变慢、代码变多' },
    { id: 'link', n: '链接期', hue: '#FF8A3D', desc: '链接时决定用哪个实现或符号：介于编译和运行之间' },
    { id: 'load', n: '加载期', hue: '#FF4D8D', desc: '程序启动加载时才确定（如插件、动态库）：启动有开销，接口要稳定' },
    { id: 'run', n: '运行期', hue: '#2FB6FF', desc: '运行时才决定（如虚函数）：随时能换实现，代价是一次跳转、难优化' },
    { id: 'train', n: '训练期', hue: '#FF3B4E', desc: '用数据和算力把规则"训练"出来：最灵活，也最贵、最难解释' }
  ];

  /* 三条元轴：理解任何技术都可以先问这三个问题 */
  M.AXES = [
    { id: 'bind', n: '绑定时机', e: 'Binding Time', q: '这个决定是什么时候拍板的？', insight: '决定拍板越早（写代码、编译时），跑得越快，但想改就得重写；拍板越晚（运行时、训练时），越灵活，但每次都要多付一点开销。虚函数和 CRTP 不是两门技术，而是"同一个多态需求"的两个时间点：一个放到运行时查表，一个放进编译期写死。' },
    { id: 'ind', n: '间接层', e: 'Indirection', q: '调用者和真正干活的代码之间隔了几层？', insight: '在"调用的人"和"干活的人"之间多站一个"中间人"，就能随时把干活的人换掉。PImpl（指针指向实现）、std::function（类型擦除）、虚函数表、虚拟内存、垃圾回收（GC）句柄、远程调用（RPC），用的都是这一招；区别只在于中间人插在哪一层、叠了几层。每多一层，灵活一分，也多一次跳转。' },
    { id: 'own', n: '所有权与状态', e: 'Ownership & State', q: '谁负责释放它？谁有资格改它？', insight: '只要有两处代码同时指着同一份数据，就必须回答两个问题：谁负责最后释放它？谁允许修改它？RAII（离开作用域自动释放）、智能指针、垃圾回收（GC）、Actor（同一时刻只让一个人改）、数据库事务，都是对这两个问题的不同答案。' }
  ];

  M.NODES = [];
  M.add = function (arr) { for (var i = 0; i < arr.length; i++) M.NODES.push(arr[i]); };
})(window.MP);
