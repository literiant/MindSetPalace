/* 思维宫殿 · 数据三：L9–L10 + 边推导 + 案例穿透 */
(function (M) {
  /* ── L9 · 软件工程与系统架构 ───────────────────────── */
  M.add([
    { id: 'domain-modeling', n: '领域建模', e: 'Domain Modeling', L: 9, d: '软件工程', t: ['data', 'type'], b: 'code', x: 0, o: '业务概念的显式化', p: '业务概念散落在字符串与魔法数字里。', i: '把领域概念变成类型与不变量，让非法状态不可表达。', m: '实体、值对象、聚合、领域事件；统一语言。', c: '前期建模成本高；模型需随认知演进。', bd: 'CRUD 为主的简单系统上重型 DDD 是过度设计。', dep: ['problem-modeling', 'invariant'], cf: ['problem-modeling'], co: ['hexagonal', 'event-sourcing'] },
    { id: 'testing', n: '测试', e: 'Testing', L: 9, d: '软件工程', t: ['safe'], b: 'run', x: 0, o: '行为的证据', p: '无法证明改动没有破坏既有行为。', i: '用可重复执行的例子固定行为契约。', m: '单元/集成/端到端金字塔；属性测试与模糊测试。', c: '维护成本；脆弱测试会阻碍重构。', bd: '测试实现细节而非行为，会让每次重构都变红。', dep: ['contract', 'di'], cf: ['eval'], co: ['ci-cd', 'refactoring'] },
    { id: 'ci-cd', n: 'CI/CD', e: 'Continuous Integration & Delivery', L: 9, d: '软件工程', t: ['safe', 'exec'], b: 'run', x: 0, o: '变更的自动化闸门', p: '集成与发布靠人工，错误发现得晚。', i: '每次提交自动构建、测试、部署，把反馈周期压到分钟。', m: '流水线 + 制品库 + 渐进发布（金丝雀/蓝绿）。', c: '基础设施成本；流水线本身需要维护。', bd: '没有可靠测试的 CI 只是“快速地把坏代码送上线”。', dep: ['testing', 'cmake'], cf: [], co: ['observability', 'versioning'] },
    { id: 'refactoring', n: '重构', e: 'Refactoring', L: 9, d: '软件工程', t: ['safe', 'type'], b: 'code', x: 0, o: '结构改善行为不变', p: '结构腐化让每次改动越来越贵。', i: '在不改变可观察行为的前提下改善内部结构。', m: '小步 + 测试保护；提取、内联、移动、改名。', c: '需要测试网；无测试时重构风险高。', bd: '没有测试保护时，先补测试再重构，别同时进行。', dep: ['testing', 'dry'], cf: [], co: ['yagni', 'kiss'] },
    { id: 'vcs', n: '版本控制', e: 'Version Control', L: 9, d: '软件工程', t: ['safe'], b: 'code', x: 0, o: '变更的历史与分支', p: '多人协作需要可追溯、可回退的变更历史。', i: '把代码历史变成有向图，分支是廉价的实验空间。', m: 'Git 的内容寻址对象模型；提交是不可变快照。', c: '合并冲突与历史混乱。', bd: '它本质是“不可变数据 + 内容寻址”，与 Event Sourcing 同构。', dep: ['immutable'], cf: ['event-sourcing'], co: ['ci-cd'] },
    { id: 'layered-arch', n: '分层架构', e: 'Layered Architecture', L: 9, d: '软件架构', t: ['type', 'safe'], b: 'compile', x: 1, o: '单向依赖', p: '模块互相依赖，无法独立理解与替换。', i: '按抽象层级分组，依赖只允许向下。', m: '表现/业务/数据；简单但容易让业务层依赖基础设施。', c: '层间转发样板；跨层需求被迫穿透。', bd: '业务规则依赖数据库的分层是假分层，用六边形修正。', dep: ['dependency-mgmt'], cf: ['hexagonal'], co: ['dip'] },
    { id: 'hexagonal', n: '六边形 / Clean', e: 'Hexagonal & Clean', L: 9, d: '软件架构', t: ['type', 'safe'], b: 'compile', x: 1, o: '依赖指向领域核心', p: '业务核心被框架与数据库绑架。', i: '把领域放中心，外部世界通过端口适配器接入，依赖箭头一律向内。', m: '端口=接口，适配器=实现；是 DIP 的架构级放大。', c: '接口与适配层数量多；小项目显得重。', bd: '脚本与原型不必六边形，会把 100 行变成 1000 行。', dep: ['dip', 'di', 'domain-modeling'], cf: ['layered-arch'], co: ['testing', 'microkernel'] },
    { id: 'microkernel', n: '微内核 / 插件', e: 'Microkernel & Plugin', L: 9, d: '软件架构', t: ['type', 'exec'], b: 'load', x: 2, o: '核心稳定扩展可换', p: '功能需要由第三方或独立团队扩展。', i: '核心只提供最小机制与扩展点，功能作为插件加载。', m: '动态库 + 稳定 ABI + 注册表；VSCode、浏览器、OS 内核。', c: 'ABI 与版本兼容是长期负担。', bd: '扩展点设计错了比没有扩展点更糟，改不动。', dep: ['abi', 'linking', 'ocp'], cf: ['microservice'], co: ['pimpl', 'ioc'] },
    { id: 'microservice', n: '微服务', e: 'Microservices', L: 9, d: '软件架构', t: ['exec', 'safe'], b: 'run', x: 3, o: '团队边界即部署边界', p: '单体让多团队互相阻塞，发布耦合。', i: '按团队与领域边界拆分独立部署单元。', m: '把进程内调用换成网络调用，代价是分布式全部难题。', c: '网络不可靠、分布式事务、运维与可观测性成本剧增。', bd: '小团队小系统上微服务是净负债；先做好模块化单体。', dep: ['rpc', 'cap', 'observability'], cf: ['microkernel'], co: ['mq', 'circuit-breaker'] },
    { id: 'cqrs', n: 'CQRS', e: 'Command Query Responsibility Segregation', L: 9, d: '软件架构', t: ['data', 'exec'], b: 'run', x: 2, o: '读写模型分离', p: '读与写的形状与一致性要求差异巨大。', i: '写模型保证不变量，读模型为查询优化，二者异步同步。', m: '把“事实稳定、解释易变”分开；常配 Event Sourcing。', c: '最终一致性、双模型同步复杂度。', bd: '读写都很简单的系统上 CQRS 是纯复杂度。', dep: ['event-sourcing', 'domain-modeling'], cf: ['event-sourcing'], co: ['mq'] },
    { id: 'event-sourcing', n: 'Event Sourcing', e: 'Event Sourcing', L: 9, d: '软件架构', t: ['data', 'safe'], b: 'run', x: 2, o: '事实不可变解释可重放', p: '只存当前状态会丢失“如何走到这里”的信息。', i: '存不可变事件序列，状态是事件的折叠结果。', m: 'append-only log + 投影；与 Git、Kafka、数据库 WAL 同构。', c: '事件 schema 演进难；重放成本高；存储持续增长。', bd: '需要强一致即时查询且无审计需求时，直接存状态更简单。', dep: ['immutable', 'mq'], cf: ['vcs', 'cqrs'], co: ['cqrs', 'observability'] },
    { id: 'rpc', n: 'RPC', e: 'Remote Procedure Call', L: 9, d: '分布式系统', t: ['exec', 'safe'], b: 'run', x: 3, o: '跨机器调用伪装', p: '跨进程调用需要像本地调用一样书写。', i: '用存根序列化参数、发送、等待、反序列化。', m: 'gRPC / Thrift；本质是把间接层插到网络另一端。', c: '网络延迟与部分失败；“像本地”的幻觉最危险。', bd: '别把 RPC 当本地调用：它会超时、会重复、会乱序。', dep: ['ipc', 'abi'], cf: ['ipc'], co: ['idempotency', 'circuit-breaker'] },
    { id: 'mq', n: '消息队列', e: 'Message Queue', L: 9, d: '分布式系统', t: ['exec', 'safe'], b: 'run', x: 2, o: '异步解耦缓冲', p: '同步调用把上下游的可用性与速度绑死。', i: '用持久化队列解耦生产与消费，削峰填谷。', m: 'Kafka/RabbitMQ；至少一次投递 → 消费端必须幂等。', c: '最终一致性、顺序与重复、运维成本。', bd: '需要立即知道结果的场景不适合异步队列。', dep: ['event-driven', 'idempotency'], cf: ['actor'], co: ['event-sourcing', 'cqrs'] },
    { id: 'cap', n: 'CAP', e: 'CAP Theorem', L: 9, d: '分布式系统', t: ['safe', 'prob'], b: 'run', x: 0, o: '分区下的取舍', p: '分布式系统能否既一致又可用？', i: '网络分区发生时，一致性与可用性只能选一个。', m: 'P 是必选项，所以真实选择是 CP 还是 AP。', c: '选 AP 要处理冲突，选 CP 要接受不可用。', bd: 'CAP 说的是分区期间，不是正常时刻；别用它否定一切一致性方案。', dep: ['rpc'], cf: ['probabilistic'], co: ['idempotency', 'distribution-shift'] },
    { id: 'idempotency', n: '幂等性', e: 'Idempotency', L: 9, d: '分布式系统', t: ['safe'], b: 'run', x: 1, o: '重复执行结果不变', p: '网络失败与慢无法区分，因此必须重试，重试会重复。', i: '让同一操作执行多次与一次效果相同。', m: '唯一请求 ID + 去重表 / 状态机前置条件。', c: '需要存去重状态；设计每个写接口时都要考虑。', bd: '天然幂等的读与覆盖写不必额外机制。', dep: ['failure-semantics', 'rpc'], cf: [], co: ['mq', 'circuit-breaker', 'state-machine'] },
    { id: 'circuit-breaker', n: '熔断与限流', e: 'Circuit Breaker & Rate Limit', L: 9, d: '分布式系统', t: ['safe', 'perf'], b: 'run', x: 1, o: '故障隔离与过载保护', p: '下游故障会拖垮上游，重试风暴放大故障。', i: '失败率超阈值就快速失败，给下游恢复时间。', m: '闭合/打开/半开三态；令牌桶与漏桶限流。', c: '阈值需调优；误熔断会拒绝正常请求。', bd: '它保护的是系统整体，不是单个请求的成功率。', dep: ['idempotency', 'failure-semantics'], cf: ['state-machine'], co: ['observability', 'microservice'] },
    { id: 'observability', n: '可观测性', e: 'Observability', L: 9, d: '系统演进', t: ['safe', 'prob'], b: 'run', x: 1, o: '从外部推断内部', p: '分布式系统的故障无法靠断点复现。', i: '用日志、指标、追踪三支柱从外部输出推断内部状态。', m: '结构化日志 + 时序指标 + 分布式追踪 + 告警。', c: '存储与采样成本；埋点侵入代码。', bd: '它是“能问出未预设的问题”，不只是预设仪表盘。', dep: ['microservice'], cf: ['eval'], co: ['ci-cd', 'calibration'] },
    { id: 'versioning', n: '版本与兼容性', e: 'Versioning & Compatibility', L: 9, d: '系统演进', t: ['safe', 'type'], b: 'link', x: 0, o: '演进的契约', p: '升级组件会破坏依赖它的其他组件。', i: '用语义化版本与兼容策略把演进变成可预期的契约。', m: 'SemVer、ABI 稳定、弃用周期、双写迁移。', c: '兼容层会长期累积成技术债。', bd: '内部单体不必严格 SemVer，公开 API 必须。', dep: ['abi', 'package-mgmt'], cf: ['odr'], co: ['microkernel', 'ci-cd'] },
    { id: 'security', n: '安全编码', e: 'Secure Coding', L: 9, d: '系统演进', t: ['safe'], b: 'code', x: 0, o: '信任边界', p: '输入不可信，边界不清就会被注入与越权。', i: '在每个信任边界验证输入，最小权限，默认拒绝。', m: '参数化查询、输出编码、内存安全、依赖扫描。', c: '安全检查有性能与开发成本。', bd: '安全不是功能，不能“以后再加”。', dep: ['contract', 'failure-semantics'], cf: [], co: ['package-mgmt', 'testing'] }
  ]);

  /* ── L10 · 学习与智能系统 ───────────────────────── */
  M.add([
    { id: 'representation', n: '表示学习', e: 'Representation Learning', L: 10, d: '表示学习', t: ['type', 'data', 'prob'], b: 'train', x: 1, o: '学出来的抽象', p: '手工特征工程无法覆盖复杂数据的结构。', i: '让模型自己学出“该用什么属性描述数据”。', m: '它是 L2 抽象的学习版：抽象不再由人写，而由目标与数据决定。', c: '不可解释、需要数据与算力、可能学到捷径特征。', bd: '数据极少或结构已知时，手工特征更可靠且可解释。', dep: ['abstraction', 'embedding'], cf: ['abstraction-modeling'], co: ['loss', 'generalization'] },
    { id: 'embedding', n: '嵌入', e: 'Embedding', L: 10, d: '表示学习', t: ['data', 'type'], b: 'train', x: 1, o: '离散→连续向量', p: '离散符号无法表达相似性与组合性。', i: '把符号映射到连续向量空间，让语义变成几何。', m: '查表 + 端到端学习；相似度变成内积或距离。', c: '维度与词表规模决定参数量；冷启动难。', bd: '符号逻辑推理任务上，纯嵌入难以保证严格性。', dep: ['representation'], cf: ['map-hash'], co: ['attention', 'vector'] },
    { id: 'attention', n: '注意力', e: 'Attention', L: 10, d: '表示学习', t: ['data', 'exec', 'type'], b: 'train', x: 1, o: '内容寻址的软分派', p: '固定窗口或递归无法灵活选取相关信息。', i: '用 query 检索 key，按相似度加权取 value——可微的软哈希表。', m: 'softmax(QKᵀ/√d)V；与虚表分派同构：都是“按某种键选实现”。', c: 'O(n²) 复杂度与显存；长序列昂贵。', bd: '短序列或局部性强的任务上，卷积/递归可能更省更快。', dep: ['embedding', 'map-hash'], cf: ['vtable', 'map-hash'], co: ['transformer', 'operator-fusion'] },
    { id: 'transformer', n: 'Transformer', e: 'Transformer', L: 10, d: '表示学习', t: ['data', 'perf'], b: 'train', x: 2, o: '堆叠的注意力块', p: '需要可并行、可缩放、长程依赖的序列模型。', i: '注意力 + 前馈 + 残差 + 归一化的可堆叠块。', m: '残差让梯度直通，归一化稳定尺度，深度带来容量。', c: '平方复杂度、显存带宽瓶颈、推理自回归串行。', bd: '小数据小任务上，Transformer 容易过拟合且不如简单模型。', dep: ['attention', 'backprop'], cf: ['pipeline'], co: ['scaling-law', 'quantization', 'distillation'] },
    { id: 'loss', n: '损失函数', e: 'Loss Function', L: 10, d: '目标与损失', t: ['prob', 'data'], b: 'train', x: 0, o: '软化的不变量', p: '需要把“什么是好”变成可优化的标量。', i: '损失是 L0 不变量的软化版：把硬约束变成可微的惩罚。', m: '交叉熵=负对数似然；MSE=高斯假设；正则项=先验。', c: '代理目标与真实目标可能背离（Goodhart）。', bd: '损失下降不等于模型变好，必须用独立指标验证。', dep: ['invariant', 'probabilistic'], cf: ['invariant', 'eval'], co: ['regularization', 'gradient-descent'] },
    { id: 'backprop', n: '反向传播', e: 'Backpropagation', L: 10, d: '优化与搜索', t: ['data', 'exec'], b: 'train', x: 0, o: '梯度的高效复用', p: '逐参数数值求梯度代价是参数量的平方级。', i: '链式法则 + 动态规划：一次反向遍历算出全部梯度。', m: '它不是新数学，是 L0 分解与组合在计算图上的复用。', c: '需保存中间激活，显存开销大。', bd: '不可微操作需要替代梯度或强化学习估计器。', dep: ['dp', 'decomposition', 'autodiff'], cf: ['dp'], co: ['gradient-descent', 'operator-fusion'] },
    { id: 'autodiff', n: '自动微分', e: 'Automatic Differentiation', L: 10, d: '优化与搜索', t: ['exec', 'data'], b: 'compile', x: 1, o: '程序→导数程序', p: '手写梯度易错且不可维护。', i: '把程序变换成计算导数的程序，精确到机器精度。', m: '前向模式（JVP）与反向模式（VJP）；计算图即 IR。', c: '图构建与内存开销；动态控制流需特殊处理。', bd: '它不是符号微分也不是数值差分，别混淆三者。', dep: ['ir', 'backprop'], cf: ['ir', 'optimizer'], co: ['jit', 'operator-fusion'] },
    { id: 'gradient-descent', n: '梯度下降', e: 'Gradient Descent', L: 10, d: '优化与搜索', t: ['data', 'prob'], b: 'train', x: 0, o: '沿局部斜率搜索', p: '高维非凸目标无法解析求解。', i: '沿负梯度小步走，用局部信息做全局搜索。', m: '它是“搜索算法”而非“求解算法”，与贪心同族但目标不同。', c: '学习率敏感；鞍点与局部极小；病态曲率收敛慢。', bd: '离散或不可微空间上梯度下降不适用。', dep: ['loss', 'backprop'], cf: ['greedy', 'algorithm-design'], co: ['optimizer-ml', 'regularization'] },
    { id: 'optimizer-ml', n: 'SGD / Adam', e: 'Optimizers', L: 10, d: '优化与搜索', t: ['data', 'perf'], b: 'train', x: 0, o: '搜索策略与状态', p: '朴素梯度下降对尺度与噪声敏感。', i: '用动量与自适应步长改造搜索策略。', m: 'Momentum 累积方向，Adam 累积一阶二阶矩。', c: '额外状态占显存（Adam 约 2 倍参数量）。', bd: 'Adam 泛化有时不如 SGD+momentum，别默认它更好。', dep: ['gradient-descent'], cf: ['optimizer'], co: ['scaling-law', 'regularization'] },
    { id: 'overfitting', n: '过拟合', e: 'Overfitting', L: 10, d: '泛化与容量', t: ['prob', 'safe'], b: 'train', x: 0, o: '记住噪声', p: '训练集表现好但新数据上崩溃。', i: '模型容量相对数据过大，把噪声当结构学了。', m: '用验证集检测；与欠拟合构成偏差-方差两端。', c: '需要更多数据或更强正则。', bd: '训练误差高时不是过拟合，别盲目加正则。', dep: ['generalization', 'bias-variance'], cf: ['bias-variance'], co: ['regularization', 'eval'] },
    { id: 'regularization', n: '正则化', e: 'Regularization', L: 10, d: '泛化与容量', t: ['prob', 'safe'], b: 'train', x: 0, o: '限制有效容量', p: '模型自由度过高，容易记住噪声。', i: '用先验偏好约束搜索空间：更简单的解优先。', m: 'L2/L1、Dropout、早停、数据增强、权重衰减。', c: '过强正则导致欠拟合。', bd: '数据量远大于参数量时，强正则可能反而有害。', dep: ['overfitting', 'loss'], cf: ['contract'], co: ['bias-variance', 'generalization'] },
    { id: 'bias-variance', n: '偏差-方差', e: 'Bias-Variance', L: 10, d: '泛化与容量', t: ['prob', 'data'], b: 'train', x: 0, o: '误差的两个来源', p: '不知道误差来自“没学到”还是“学太多”。', i: '把泛化误差分解为偏差、方差与不可约噪声。', m: '高偏差→加容量；高方差→加数据或正则。', c: '经典分解在深度学习中需修正（双下降）。', bd: '现代过参数化模型出现双下降，经典 U 形曲线不完全适用。', dep: ['generalization'], cf: ['overfitting'], co: ['regularization', 'scaling-law'] },
    { id: 'generalization', n: '泛化', e: 'Generalization', L: 10, d: '泛化与容量', t: ['prob', 'safe'], b: 'train', x: 0, o: '在未见分布上成立', p: '训练集上的正确不代表真实世界正确。', i: '泛化是“在未见样本上仍成立”，与记忆严格区分。', m: '用独立验证/测试集估计；分布一致是前提。', c: '需要留出数据；估计本身有方差。', bd: '分布偏移下，再好的验证集也不能保证线上表现。', dep: ['probabilistic'], cf: ['testing', 'overfitting'], co: ['distribution-shift', 'eval'] },
    { id: 'scaling-law', n: '缩放律', e: 'Scaling Laws', L: 10, d: '泛化与容量', t: ['prob', 'perf'], b: 'train', x: 0, o: '算力与性能的幂律', p: '不知道该把预算投在参数、数据还是算力上。', i: '损失随参数/数据/算力呈可预测的幂律下降。', m: 'Chinchilla 指出参数与数据应同比增长。', c: '外推有风险；幂律不保证能力涌现。', bd: '它预测损失，不预测具体能力；别用它承诺下游表现。', dep: ['bias-variance', 'transformer'], cf: ['complexity'], co: ['quantization', 'distillation'] },
    { id: 'probabilistic', n: '概率建模', e: 'Probabilistic Modeling', L: 10, d: '概率与不确定性', t: ['prob', 'safe'], b: 'train', x: 0, o: '用分布表达未知', p: '确定性输出无法表达“我有多不确定”。', i: '把未知量建模为分布，而非单点值。', m: '似然、先验、后验；贝叶斯推断与变分近似。', c: '推断计算昂贵；先验选择影响结论。', bd: '数据充足且只需点预测时，概率建模是额外复杂度。', dep: [], cf: ['cap'], co: ['loss', 'calibration', 'generalization'] },
    { id: 'calibration', n: '校准', e: 'Calibration', L: 10, d: '概率与不确定性', t: ['prob', 'safe'], b: 'train', x: 0, o: '置信度与正确率对齐', p: '模型说 90% 把握时，实际只有 60% 正确。', i: '让预测置信度与真实正确频率一致。', m: '温度缩放、可靠性图、ECE 指标。', c: '校准可能牺牲一点准确率。', bd: '排序任务只关心相对顺序，不必强求校准。', dep: ['probabilistic', 'eval'], cf: ['observability'], co: ['distribution-shift', 'generalization'] },
    { id: 'distribution-shift', n: '分布偏移', e: 'Distribution Shift', L: 10, d: '概率与不确定性', t: ['prob', 'safe'], b: 'run', x: 0, o: '训练与部署分布不一致', p: '线上数据与训练数据不同，模型静默退化。', i: 'AI 的主要失败模式不是 bug，而是分布变了。', m: '协变量偏移/标签偏移/概念漂移；OOD 检测与监控。', c: '需要持续监控与再训练管线。', bd: '它难复现，因此不能用传统调试手段处理。', dep: ['generalization', 'observability'], cf: ['cap'], co: ['calibration', 'data-pipeline', 'eval'] },
    { id: 'data-pipeline', n: '数据管线', e: 'Data Pipeline', L: 10, d: '学习系统工程', t: ['data', 'safe'], b: 'run', x: 1, o: '数据的生产与治理', p: '模型质量的上限由数据质量决定。', i: '把采集、清洗、标注、版本化、划分做成可复现管线。', m: '数据版本 + 泄漏检查 + 血缘追踪。', c: '工程量常大于模型本身。', bd: '数据泄漏（测试集信息进训练）会让全部指标失真。', dep: ['generalization', 'vcs'], cf: ['ci-cd'], co: ['eval', 'distribution-shift'] },
    { id: 'quantization', n: '量化', e: 'Quantization', L: 10, d: '学习系统工程', t: ['perf', 'mem'], b: 'compile', x: 0, o: '有损精度压缩', p: 'FP32 推理的内存与带宽成本过高。', i: '用低比特表示权重与激活，牺牲少量精度换数量级效率。', m: 'INT8/INT4、PTQ/QAT；本质是有损编译优化。', c: '精度损失；离群值敏感。', bd: '对精度极敏感的任务需 QAT 或混合精度，别直接 PTQ。', dep: ['aot', 'storage-hierarchy'], cf: ['aot'], co: ['distillation', 'operator-fusion'] },
    { id: 'distillation', n: '蒸馏', e: 'Distillation', L: 10, d: '学习系统工程', t: ['perf', 'prob'], b: 'train', x: 1, o: '大模型教小模型', p: '大模型效果好但部署不起。', i: '让小模型模仿大模型的输出分布而非硬标签。', m: '软标签携带类间相似信息，相当于内联特化。', c: '需要教师模型推理成本；学生容量上限。', bd: '学生容量太小时蒸馏收益有限，不如直接训小模型。', dep: ['loss', 'scaling-law'], cf: ['inline-cache'], co: ['quantization'] },
    { id: 'operator-fusion', n: '算子融合', e: 'Operator Fusion', L: 10, d: '学习系统工程', t: ['perf', 'exec'], b: 'compile', x: 0, o: '合并计算减少访存', p: '逐算子执行让中间结果反复进出显存。', i: '把多个算子合成一个 kernel，中间量留在寄存器。', m: '与编译器循环融合同构；计算图就是 IR。', c: '融合模式需匹配；调试困难。', bd: '算子间有全局依赖（如 softmax 归约）时融合受限。', dep: ['ir', 'optimizer', 'cache-friendly'], cf: ['optimizer'], co: ['quantization', 'attention'] },
    { id: 'eval', n: '评测设计', e: 'Evaluation Design', L: 10, d: '学习系统工程', t: ['prob', 'safe'], b: 'run', x: 0, o: '可信的度量', p: '指标选错或数据泄漏会让整个项目自欺。', i: '评测是 AI 的测试：设计能反映真实目标的独立度量。', m: '留出集、交叉验证、消融、置信区间、污染检查。', c: '好评测的设计成本常被低估。', bd: '代理指标与真实目标背离是 AI 最常见的自欺。', dep: ['generalization', 'testing'], cf: ['testing', 'loss'], co: ['calibration', 'data-pipeline', 'observability'] }
  ]);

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
    { k: '元轴 A', t: '决定越早，跑得越快；决定越晚，改得越灵活。', d: '把"用哪个实现"写死在编译期（例如 CRTP：让基类模板记住派生类），没有间接跳转，跑得快；放到运行期再查虚函数表，随时能换实现，但每次调用多一次跳转。两者不是两门技术，而是同一条轴上的两端。', axis: 'bind' },
    { k: '元轴 B', t: '在"调用的人"和"干活的人"之间多站一个中间人，就能随时替换。', d: 'PImpl（把实现藏进一个指针）、类型擦除、虚函数表、虚拟内存、垃圾回收（GC）句柄、远程过程调用（RPC），本质都是"加一层可替换的中间人"。区别只在中间人放在哪一层、叠了几层。', axis: 'ind' },
    { k: '元轴 C', t: '所有关于"释放与共享"的设计，都在回答同一个问题。', d: '一份数据只要被两个地方同时引用，就要说清：谁负责最后释放它？谁允许修改它？RAII（离开作用域自动释放）、智能指针、垃圾回收（GC）、Actor（同一时刻只有一个人改）、数据库事务，是同一个问题的不同答案。', axis: 'own' },
    { k: 'L2', t: '设计模式，是语言能力不够用时的"替代写法"。', d: '比如语言没有闭包时，才需要"策略模式"造一堆类；有了闭包，传一个函数就解决了。学模式时先问：它在补语言缺的哪块能力？现在这块还缺吗？', axis: null },
    { k: 'L7', t: '很多"高级抽象变慢"，最后都绕不开四笔账。', d: '一次间接跳转（虚函数、std::function）、一次堆分配（new、闭包超出小缓冲）、一次缓存未命中（数据散落）、一次没能内联的调用。看到性能问题，先查这四项。', axis: null },
    { k: 'L8', t: '硬件的速度不是均匀的：差一个存放位置，可能差上百倍。', d: '粗略按 CPU 周期算：寄存器 ≈ 0，L1 缓存 ≈ 4，L3 缓存 ≈ 40，内存 ≈ 200，固态硬盘 ≈ 10 万，网络 ≈ 100 万。所以"数据离 CPU 有多近"常常比"算法多聪明"更影响速度。', axis: null },
    { k: 'L9', t: '架构设计只做一件事：把易变的和稳定的分开。', d: '业务规则相对稳定，数据库、界面框架、消息队列容易换。分层架构、六边形架构（Clean）、微内核插件、读写分离（CQRS），都是让依赖指向稳定一侧的不同画法。', axis: null },
    { k: 'L10', t: 'AI 只是把"什么时候做决定"推到了最晚。', d: '传统程序：人把规则写好（写码时决定）；机器学习：用数据和训练搜出规则（训练时决定），使用时只是执行。所以量化（压精度）像有损优化，蒸馏（大模型教小模型）像内联特化，算子融合像编译器的循环合并。', axis: 'bind' },
    { k: '同构', t: '注意力机制和哈希表，其实是同一个思路。', d: '哈希表用 key 直接查到对应内容；注意力用相似度给所有内容打分再加权求和。区别是：哈希表只查"完全相等"，注意力能找出"最像谁"，而且可求导、能训练。', axis: 'ind' },
    { k: '闭环', t: '能说出"什么时候别用它"，才算真的学会了。', d: '五步：① 它在哪一层、解决什么问题 → ② 它依赖谁、容易和谁混淆 → ③ 写一个最小例子 → ④ 说一个反例（什么时候会出错或不该用）→ ⑤ 用一句话说出它的代价。走完五步，概念才真正属于你。', axis: null }
  ];

  M.QUESTIONS = [
    '这个选择能不能提前到编译期定下来？',
    '中间这一层间接能不能去掉？',
    '这份状态能不能不让多人共享？'
  ];

  /* ── 边推导与索引 ───────────────────────── */
  M.build = function () {
    var byId = {};
    M.NODES.forEach(function (n) {
      byId[n.id] = n;
      n.dep = n.dep || []; n.cf = n.cf || []; n.co = n.co || [];
      n.t = n.t || []; n.u = n.u || [];
      n.x = n.x == null ? 0 : n.x;
      n.layer = M.LAYERS[n.L];
      n.dim = n.layer.dim;
      n.hue = n.layer.hue;
      n.degree = 0;
    });
    var edges = [], seen = {};
    function link(a, b, kind) {
      if (!byId[a] || !byId[b] || a === b) return;
      var key = kind + '|' + (a < b ? a + '~' + b : b + '~' + a);
      if (seen[key]) return;
      seen[key] = 1;
      edges.push({ s: byId[a], t: byId[b], kind: kind });
      byId[a].degree++; byId[b].degree++;
    }
    M.NODES.forEach(function (n) {
      n.dep.forEach(function (d) { link(n.id, d, 'dep'); });
      n.cf.forEach(function (d) { link(n.id, d, 'cf'); });
      n.co.forEach(function (d) { link(n.id, d, 'co'); });
    });
    // 缺失引用清理：保证卡片里的邻居都可点击
    M.NODES.forEach(function (n) {
      ['dep', 'cf', 'co'].forEach(function (k) {
        n[k] = n[k].filter(function (id) { return !!byId[id] && id !== n.id; });
      });
    });
    M.byId = byId;
    M.EDGES = edges;
    M.STATS = {
      nodes: M.NODES.length,
      edges: edges.length,
      dep: edges.filter(function (e) { return e.kind === 'dep'; }).length,
      cf: edges.filter(function (e) { return e.kind === 'cf'; }).length,
      co: edges.filter(function (e) { return e.kind === 'co'; }).length,
      full: M.NODES.filter(function (n) { return n.r || n.code; }).length
    };
    return M;
  };
})(window.MP);