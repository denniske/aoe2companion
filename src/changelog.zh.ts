// Simplified Chinese overrides for bundled release notes.
//
// Entries are matched by version and change index. Any version or index absent
// here falls back to the upstream English note in `changelog.ts`, so no release
// note is hidden or removed. Change `type` and `author` are kept from the
// upstream source; contributor names are preserved verbatim.
//
// The bulk of the historical release notes are upstream-authored English content.
// This table grows as the corresponding Chinese notes are confirmed; missing
// entries intentionally keep the English fallback rather than being machine
// translated on the fly.

export interface IChangelogZhEntry {
    title: string;
    content?: string;
}

export const changelogZh: Record<string, IChangelogZhEntry[]> = {
    '229.0.0': [
        {
            title: '在对局分析地图上显示 Krepost 与 Donjon 图标',
        },
    ],
    '228.0.0': [
        {
            title: '修复 Android 上数据不加载的问题',
        },
        {
            title: '修复点击通知未跳转至对局的问题',
        },
    ],
    '226.0.0': [
        {
            title: '全新全局统计',
            content: '涵盖全部文明、地图与水平分段的统计',
        },
        {
            title: '在个人、关注玩家与职业玩家面板中显示排队中的玩家',
        },
        {
            title: '在对局分析中加入开局流程与平均 EAPM',
        },
        {
            title: '修正单位特色标记',
        },
    ],
    '218.0.0': [
        {
            title: '在排行榜中搜索玩家',
        },
        {
            title: '新增波兰语',
        },
        {
            title: '已适配 [AoE II DE 更新 188329](https://www.ageofempires.com/news/age-of-empires-ii-definitive-edition-update-188329/)',
        },
        {
            title: '已关联资料显示家庭共享的最近在线时间',
        },
        {
            title: '内部框架更新（SDK 58）',
        },
        {
            title: '修复胜率图表',
        },
        {
            title: '修正特色单位标签与列表',
            content: '投石车与轻骑兵不再显示为特色单位；翼骑兵归入立陶宛，萨瓦尔归入波斯，帝国散兵归入越南。',
        },
    ],
    '216.0.0': [
        {
            title: '已适配 [AoE II DE 维京传奇](https://www.ageofempires.com/news/the-viking-sagas-available-now-for-age-of-empires-ii-definitive-edition/)',
            content: '注：部分单位升级尚未收录，将在后续补充。',
        },
        {
            title: '重新设计玩家页面',
            content: '玩家页面设计现已与网页版一致：展示各排行榜与最常用地图/文明的卡片；不活跃排行榜默认隐藏，可手动展开；排行榜下方显示玩家最近对局；点击排行榜卡片可查看分数历史与统计数据。',
        },
        {
            title: '在胜率统计中隐藏无胜率数据的文明（契丹、女真）',
        },
    ],
    '215.0.0': [
        {
            title: '借助 AI 补充缺失翻译',
        },
        {
            title: '修复翻译加载问题',
        },
        {
            title: '修复人机快速对局的显示问题',
        },
    ],
    '211.0.0': [
        {
            title: '修复开局流程中绵羊与野猪图标',
        },
    ],
    '210.0.0': [
        {
            title: '修复印加、马普切、穆伊斯卡与图皮的科技树僧侣图标',
        },
        {
            title: '修复排行榜滚动性能',
        },
        {
            title: '速率限制',
            content: '应用将遵守服务器速率限制，并在服务器允许的最快节奏下重试获取数据。',
        },
    ],
};
