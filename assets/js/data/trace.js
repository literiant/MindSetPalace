/* 思维宫殿 · 案例链路与总纲文本 */
(function (M) {
  /* ── 跨层链路：拿具体代码走一遍，看它在各层发生了什么 ───────────────────────── */
  M.TRACE = {
    cases: [
      {
        id: 'executor', n: '任务执行框架', e: 'Task Executor',
        brief: '要做一个能接收任意类型任务、统一排队与调度的 C++ 执行框架。TaskA、TaskB 和 lambda 没有共同基类，却都要能被 ex.submit(...) 收下并执行。这个案例会走完全部十一层。',
        code: 'struct TaskA { void execute(); };\nstruct TaskB { void execute(); };\n\n// 目标：统一存储、统一调度\nExecutor ex;\nex.submit(TaskA{});\nex.submit([]{ /* ... */ });',
        steps: [
          { L: 0, nodes: ['problem-modeling', 'invariant', 'failure-semantics'], t: '先别急着选技术，先回答"怎样算做对了"：写下两条不变量——每个提交的任务恰好执行一次，失败的任务不能被悄悄丢掉。再写下失败语义：execute() 抛异常时，框架是上报、重试还是终止？', code: '// 对账：submitted == executed + failed + pending' },
          { L: 1, nodes: ['oop', 'generic-prog', 'data-oriented'], t: '选组织方式：对使用者，暴露一个"任务对象"（面向对象封装，传进来就行）；对框架内部，用模板接住任意可调用物（泛型编程）；任务放进连续数组而不是链表（数据导向，对缓存更友好）。' },
          { L: 2, nodes: ['abstraction', 'polymorphism', 'composition'], t: '设计对外接口：把"能执行的东西"抽象成一个任务概念，用多态或类型擦除统一处理不同种类；用"持有"（组合）接纳任意任务，而不是强迫用户继承某个基类。', code: 'struct Task { void run(); };  // 对外只有这一个动作' },
          { L: 3, nodes: ['type-erasure', 'raii', 'thread-pool', 'sbo'], t: '挑落地技术：类型擦除（把任意 callable 藏进统一类型）、RAII（锁和资源离开作用域自动释放）、线程池（复用线程，省掉反复创建的开销）、SBO（小闭包直接存在任务对象内部，免一次堆分配）。', code: 'Task t = []{ work(); };   // 类型擦除 + SBO\nstd::lock_guard g(m);     // RAII' },
          { L: 4, nodes: ['template', 'virtual-fn', 'value-category', 'object-model'], t: '看语言机制怎么支撑：模板构造函数接住具体类型，虚函数（或函数指针表）完成一次分派，移动语义把闭包里的资源"搬"进任务对象，值类别决定参数能不能被搬走。', code: 'template<class F> Task(F&& f)\n  : p(new Model<std::decay_t<F>>(std::forward<F>(f))) {}' },
          { L: 5, nodes: ['std-function', 'vector', 'thread-api'], t: '标准库里的现成零件：std::function 就是类型擦除的成品，std::vector 用来存任务队列，mutex / condition_variable / jthread 负责同步与等待。', code: 'std::vector<std::function<void()>> queue;' },
          { L: 6, nodes: ['cmake', 'linking', 'header-model'], t: '编译与链接：用 CMake 把框架编成独立库；头文件只暴露 Task 的接口，实现放进 .cpp，改内部实现时不会触发整个项目重编译。', code: 'add_library(executor src/executor.cpp)\ntarget_link_libraries(app PRIVATE executor)' },
          { L: 7, nodes: ['stack-heap', 'vtable', 'thread-scheduling', 'coroutine-frame'], t: '运行时的账：每执行一次任务，多一次间接跳转（难内联）；闭包太大放不进 SBO，就多一次堆分配；线程什么时候被调度，决定延迟会不会抖。', code: '// 账单：间接跳转 + 可能的堆分配 + 缓存未命中' },
          { L: 8, nodes: ['cache-line', 'false-sharing', 'memory-order'], t: '硬件的账：队列头、尾两个计数器如果落在同一个缓存行里，多个线程会不停作废对方的缓存（伪共享）；写无锁队列还必须把内存序写对。这些决定多核能不能扩展。', code: 'alignas(64) std::atomic<size_t> head;\nalignas(64) std::atomic<size_t> tail;' },
          { L: 9, nodes: ['testing', 'observability', 'hexagonal'], t: '长期维护：把调度器做成接口从外部传进来，测试时可以换成假的；用指标暴露队列长度与拒绝率；模块边界清晰，将来换调度策略不波及业务代码。', code: 'Executor(Scheduler& s);  // 依赖注入 → 可测试' },
          { L: 10, nodes: ['eval', 'distillation', 'calibration'], t: '如果任务本身是模型推理：规则不再由人写，而是训练出来的——决定被推到了训练期。框架要区分训练图和推理图，评测看吞吐与延迟，而不只看正确率。', code: '// 训练 ≈ 编译，推理 ≈ 执行' }
        ]
      },
      {
        id: 'virtual', n: '一次虚函数调用', e: 'Virtual Call',
        brief: '图形基类 Shape 有一个虚函数 area()，Circle 和 Rect 各自实现它。调用 s->area() 这一行，从源码到 CPU 究竟经过了什么？不是每一层都会出场，这里只列出真正发生事情的层。',
        code: 'struct Shape {\n  virtual double area() const = 0;\n  virtual ~Shape() = default;\n};\nstruct Circle : Shape {\n  double r;\n  double area() const override { return 3.14159 * r * r; }\n};\nstd::unique_ptr<Shape> s = std::make_unique<Circle>(Circle{2.0});\ndouble a = s->area();   // ← 这一行发生了什么？',
        steps: [
          { L: 0, nodes: ['problem-modeling', 'invariant'], t: '先建模：写下不变量——s 一定指向一个合法图形，area() 的返回值一定非负。选择"用同一个接口处理不同图形"这个模型，避免在调用处写一长串 if (type == 圆) / else if (type == 矩形)。' },
          { L: 1, nodes: ['oop'], t: '选范式：面向对象——把"面积怎么算"交给对象自己，调用方只负责发消息 area()，不关心背后是圆还是矩形。' },
          { L: 2, nodes: ['abstraction', 'polymorphism', 'ocp', 'lsp'], t: '设计抽象：Shape 只暴露"能算面积"这一件事；以后新增图形不用改调用方（对扩展开放、对修改关闭）；Circle "是一种" Shape，所以这里用继承是合理的，而不是为了偷懒复用代码。' },
          { L: 3, nodes: ['dynamic-polymorphism', 'type-erasure'], t: '挑落地技术：动态多态（虚函数分派）。如果图形种类固定已知、又很在意性能，可以换成 variant + visit 或模板（静态多态），省掉下面那次间接跳转。' },
          { L: 4, nodes: ['virtual-fn', 'inheritance', 'object-model', 'ctor-dtor'], t: '看语言机制：virtual 让函数进入虚函数表，override 让编译器核对签名；必须通过指针或引用调用才会分派到子类（按值传参会"对象切片"）。每个多态对象里悄悄多存了一个指针（vptr）；unique_ptr 负责自动释放对象。' },
          { L: 6, nodes: ['object-file', 'linking'], t: '编译与链接：编译器为 Shape 生成一张虚函数表（vtable），Circle 那张表里的 area 槽位填着 Circle::area 的地址。Circle::area 的机器码通常在另一个 .cpp 里，由链接器把地址接上。' },
          { L: 7, nodes: ['vtable', 'stack-heap', 'devirtualization'], t: '运行时：这一行实际做三步——从对象头取出 vptr → 在 vtable 里找到 area 的槽位 → 间接跳到 Circle::area。账单：一次额外读内存 + 一次间接跳转，而且通常没法内联。作用域结束时，unique_ptr 还会通过虚析构函数正确释放 Circle。', code: '// 近似过程\nvptr = *(void***)s;\nfn   = vptr[slot_of_area];\nfn(s);' },
          { L: 8, nodes: ['branch-prediction', 'cache-line', 'storage-hierarchy'], t: '硬件视角：间接跳转让 CPU 的分支预测器容易猜错（圆和矩形交替出现时尤其明显），猜错一次要浪费十几个周期；多态对象散落在堆上，连续遍历时容易缓存未命中——游戏引擎里大量对象因此改用数据导向布局。' },
          { L: 9, nodes: ['testing', 'versioning'], t: '团队协作：新增一种图形 = 新增一个类 + 一张测试，调用方一行不改；接口稳定后不同小组可以并行开发。反过来，如果图形永远只有两三种，也值得讨论是否不需要这层虚函数。' }
        ]
      },
      {
        id: 'vector', n: '一次 vector 扩容', e: 'Vector Growth',
        brief: 'std::vector<int> v 连续 push_back 1000 次。绝大多数调用都很便宜，但其中某一次会突然变贵——它到底做了什么？',
        code: 'std::vector<int> v;\nfor (int i = 0; i < 1000; ++i) v.push_back(i);\n// 某一刻 push_back 触发了扩容：发生了什么？',
        steps: [
          { L: 0, nodes: ['complexity', 'amortized', 'invariant'], t: '先算账：单次扩容要把已有的 n 个元素全搬到新内存，是 O(n)，很贵；但平均摊到每次 push_back 上只有 O(1)（摊还分析）。不变量：size ≤ capacity，并且所有元素始终连续存放。', code: '// 不变量：size <= capacity，元素地址连续' },
          { L: 3, nodes: ['exception-safety', 'object-pool'], t: '技术方案：动态数组 + 成倍增长（常见 1.5 倍或 2 倍）。搬家顺序很讲究：先申请新内存 → 把元素搬过去 → 全部成功后再释放旧内存，中途失败也不会弄坏原数据（强异常安全保证）。' },
          { L: 4, nodes: ['ctor-dtor', 'value-category'], t: '语言机制：搬家时调用的是移动构造还是拷贝构造，取决于元素类型是否支持移动；内存从哪里来由分配器（allocator）决定。如果元素是 std::string 这类对象，移动通常只是搬指针，拷贝则是深拷贝。' },
          { L: 5, nodes: ['vector', 'stl-algorithms'], t: '标准库接口：size() 是现有元素个数，capacity() 是当前容量；想避免反复扩容，可以在循环前 reserve(1000) 一次性预留够。' },
          { L: 7, nodes: ['stack-heap', 'new-delete'], t: '运行时账单：向分配器申请一块更大的内存 → 旧元素逐个移动到新地址 → 释放旧内存 → 更新起始指针、size、capacity。触发扩容的那一次 push_back，成本是 O(n)。', code: '// 扩容近似流程\nnb = alloc(cap * 2);\nfor (auto& e : old) construct(nb + i++, std::move(e));\nfree(old); data = nb; cap *= 2;' },
          { L: 8, nodes: ['storage-hierarchy', 'cache-line'], t: '硬件视角：新内存是一整块连续地址，顺序读写对缓存最友好，所以搬 1000 个 int 很快；但大块分配可能触发操作系统调用和缺页；如果元素是带堆资源的大对象，搬家本身也会很贵。' },
          { L: 9, nodes: ['observability', 'testing'], t: '工程实践：对延迟敏感的场景（游戏帧循环、实时系统）不能只看"均摊 O(1)"——扩容那一次可能造成卡顿。常见做法是提前 reserve、用对象池预分配，或者接受偶发抖动但对它做监控。' }
        ]
      }
    ]
  };

  /* ── 总纲：用大白话讲清十条核心直觉 ───────────────────────── */
  M.INSIGHTS = [
    { k: '元轴 A', g: 'axis', t: '决定越早，跑得越快；决定越晚，改得越灵活。', d: '把"用哪个实现"写死在编译期（例如 CRTP：让基类模板记住派生类），没有间接跳转，跑得快；放到运行期再查虚函数表，随时能换实现，但每次调用多一次跳转。两者不是两门技术，而是同一条轴上的两端。', axis: 'bind' },
    { k: '元轴 B', g: 'axis', t: '在"调用的人"和"干活的人"之间多站一个中间人，就能随时替换。', d: 'PImpl（把实现藏进一个指针）、类型擦除、虚函数表、虚拟内存、垃圾回收（GC）句柄、远程过程调用（RPC），本质都是"加一层可替换的中间人"。区别只在中间人放在哪一层、叠了几层。', axis: 'ind' },
    { k: '元轴 C', g: 'axis', t: '所有关于"释放与共享"的设计，都在回答同一个问题。', d: '一份数据只要被两个地方同时引用，就要说清：谁负责最后释放它？谁允许修改它？RAII（离开作用域自动释放）、智能指针、垃圾回收（GC）、Actor（同一时刻只有一个人改）、数据库事务，是同一个问题的不同答案。', axis: 'own' },
    { k: 'L2', g: 'layer', t: '设计模式，是语言能力不够用时的"替代写法"。', d: '比如语言没有闭包时，才需要"策略模式"造一堆类；有了闭包，传一个函数就解决了。学模式时先问：它在补语言缺的哪块能力？现在这块还缺吗？', axis: null },
    { k: 'L7', g: 'layer', t: '很多"高级抽象变慢"，最后都绕不开四笔账。', d: '一次间接跳转（虚函数、std::function）、一次堆分配（new、闭包超出小缓冲）、一次缓存未命中（数据散落）、一次没能内联的调用。看到性能问题，先查这四项。', axis: null },
    { k: 'L8', g: 'layer', t: '硬件的速度不是均匀的：差一个存放位置，可能差上百倍。', d: '粗略按 CPU 周期算：寄存器 ≈ 0，L1 缓存 ≈ 4，L3 缓存 ≈ 40，内存 ≈ 200，固态硬盘 ≈ 10 万，网络 ≈ 100 万。所以"数据离 CPU 有多近"常常比"算法多聪明"更影响速度。', axis: null },
    { k: 'L9', g: 'layer', t: '架构设计只做一件事：把易变的和稳定的分开。', d: '业务规则相对稳定，数据库、界面框架、消息队列容易换。分层架构、六边形架构（Clean）、微内核插件、读写分离（CQRS），都是让依赖指向稳定一侧的不同画法。', axis: null },
    { k: 'L10', g: 'layer', t: 'AI 只是把"什么时候做决定"推到了最晚。', d: '传统程序：人把规则写好（写码时决定）；机器学习：用数据和训练搜出规则（训练时决定），使用时只是执行。所以量化（压精度）像有损优化，蒸馏（大模型教小模型）像内联特化，算子融合像编译器的循环合并。', axis: 'bind' },
    { k: '同构', g: 'bridge', t: '注意力机制和哈希表，其实是同一个思路。', d: '哈希表用 key 直接查到对应内容；注意力用相似度给所有内容打分再加权求和。区别是：哈希表只查"完全相等"，注意力能找出"最像谁"，而且可求导、能训练。', axis: 'ind' },
    { k: '闭环', g: 'bridge', t: '能说出"什么时候别用它"，才算真的学会了。', d: '五步：① 它在哪一层、解决什么问题 → ② 它依赖谁、容易和谁混淆 → ③ 写一个最小例子 → ④ 说一个反例（什么时候会出错或不该用）→ ⑤ 用一句话说出它的代价。走完五步，概念才真正属于你。', axis: null }
  ];

  M.QUESTIONS = [
    '这个选择能不能提前到编译期定下来？',
    '中间这一层间接能不能去掉？',
    '这份状态能不能不让多人共享？'
  ];
})(window.MP);
