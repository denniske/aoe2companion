# Simplified Chinese Translation Improvements

## Overview

This document summarizes improvements to the Simplified Chinese (`zh-hans`) localization of AoE2 Companion. The changes address terminology accuracy, UI wording, consistency between related strings, and previously missing translations. The implemented changes are limited to `assets/translations/zh-hans.json`; no application source code was modified. A separate section lists proposals that require an upstream key or source change before they can be implemented.

## Summary of Changes

- Mistranslation fixes: 20
- Terminology alignment: 54
- Naturalness and clarity: 23
- Brand and abbreviation retention: 3
- Missing Simplified Chinese translations filled: 19
- **Total: 119**

## Implemented Translation Improvements

| Key | Original Chinese | Revised Chinese | Reason |
|---|---|---|---|
| `leaderboard.noplayerfound` | 没有列出球员。 | 暂无上榜玩家。 | “Player” was mistranslated as 球员 (sports player). In this app a player is an Age of Empires player; the label now reads “no players listed on the leaderboard”. |
| `leaderboard.error` | 提取数据时发生错误。 | 获取数据时发生错误。 | “提取数据” is awkward in Chinese UI wording; replaced with the standard “获取数据” (fetch data). |
| `home.card.findplayers.description` | 搜索玩家并查看对战记录、文明和评分 | 搜索玩家并查看对战记录、文明和分数 | Rating (Elo value) is consistently rendered as 分数; the leftover 评分 was aligned to 分数 to match the rest of the Rating family. |
| `main.stats.heading.ally` | 盟国 | 盟友 | In a match-team context “Ally” means a teammate, not a nation; 盟友 matches the ally/teammate sense. |
| `main.stats.heading.won` | 韩元 | 胜场 | “Won” was mistranslated as 韩元 (Korean currency Won); the column counts wins, so 胜场 (wins) is correct. |
| `main.stats.nomatches` | 尚无比赛。 | 尚无对局。 | Match in the match-history sense is consistently rendered 对局; 比赛 was aligned to 对局. |
| `main.profile.heading.rank` | 秩 | 排名 | Rank (leaderboard position) is rendered 排名; the single character 秩 was incomplete and non-standard. |
| `main.profile.heading.rating` | 评分 | 分数 | Rating (Elo) is rendered 分数; 评分 was aligned to the Rating terminology used elsewhere. |
| `main.profile.heading.won` | 韩元 | 胜场 | “Won” was mistranslated as 韩元 (Korean currency Won); the column counts wins, so 胜场 (wins) is correct. |
| `main.profile.heading.streak` | 条纹 | 连续战绩 | “Streak” was mistranslated as 条纹 (stripes). The neutral header now reads 连续战绩 (current streak record), staying direction-neutral so the separate winning/losing labels remain authoritative. |
| `main.profile.clan` | 氏族 | 公会 | Clan (player social group) is rendered 公会; 氏族 was not the established community term. |
| `main.profile.reset.action.reset` | 重启 | 重置 | A UI Reset action is 重置, not 重启 (restart); wording aligned to standard control labels. |
| `enum.slottype.player` | 播放器 | 玩家 | “Player” was mistranslated as 播放器 (media player); the slot type is a human player, so 玩家 is correct. |
| `enum.slottype.ai` | 人工智能 | AI | The AI abbreviation is kept as AI, matching other languages and UI brevity; 人工智能 was unnecessarily expanded. |
| `enum.slottype.closed` | 关闭 | 已锁定 | A closed lobby slot is a locked slot; 已锁定 describes the slot state more accurately than the literal 关闭. |
| `enum.slottype.open` | 打开 | 可加入 | An open lobby slot is joinable; 可加入 expresses that state, rather than the literal 打开. |
| `enum.unitclass.unused` | 没用过 | 未使用 | “没用过” was colloquial; 未使用 matches the neutral enum label style. |
| `enum.unitclass.warelephants` | 战争大象 | 战象 | Official AoE2 Chinese term for war elephants is 战象. |
| `enum.unitclass.stonedefense` | 石头防御 | 石料防御 | Official category term is 石料防御; 石头防御 was a literal rendering. |
| `enum.unitclass.fepredatoranimals` | 富裕捕食动物 | 捕食性动物 | “FE” was mistranslated as 富裕; the category is predator animals, so 捕食性动物 removes the erroneous sense. |
| `enum.unitclass.archers` | 弓箭手 | 步弓手 | Official category term for the archer line is 步弓手; 弓箭手 was the generic literal term. |
| `enum.unitclass.shipsandcamelsandsaboteurs` | 轮船，骆驼和破坏者 | 船与破坏者 | The official category name is “Ships and Saboteurs” / 船与破坏者; camels belong to a separate class, so the camel mention was removed. |
| `enum.unitclass.rams` | 公羊 | 冲车 | “Ram” was read as the animal (公羊); in siege context the ram is the battering ram, 冲车. |
| `enum.unitclass.wallsandgates` | 墙壁和大门 | 城墙与城门 | Official category wording is 城墙与城门. |
| `enum.unitclass.spearunits` | 长枪类单位 | 长矛兵 | Official line term is 长矛兵; the prior 长枪类单位 was descriptive rather than the standard category name. |
| `enum.unitclass.cavalryarchers` | 骑兵弓箭手 | 骑射手 | Official category term is 骑射手. |
| `enum.unitclass.condottieros` | Condottieros | 意大利佣兵 | Official category/unit name is 意大利佣兵 (Condottieri); the English plural was localized to the official Chinese term. |
| `enum.unitclass.organgundamage` | 机关枪伤害 | 风琴炮炮弹 | “Organ Gun” was mistaken for a machine gun (机关枪); it is the Organ Gun (风琴炮) unit, and the damage class renders as 风琴炮炮弹. |
| `enum.unitclass.fishingships` | 钓鱼船 | 渔船 | Official term is 渔船; 钓鱼船 was a literal rendering. |
| `enum.unitclass.mamelukes` | 马默卢克 | 马穆鲁克 | Official transliteration is 马穆鲁克; 马默卢克 was an inconsistent rendering. |
| `main.profile.ratinghistory.heading` | 评分历史 | 分数历史 | Rating History aligned to the consistent Rating term 分数 → 分数历史. |
| `main.profile.follow` | 跟随 | 关注 | Follow a player is 关注; 跟随 was the literal sense. |
| `winrates.chart.winratebyrating` | 按评分的胜率 | 分数段胜率 | Elo-bracket chart label aligned to the consistent Rating term 分数 and clarified as 分数段胜率 (win rate by rating bracket). |
| `winrates.chart.playratebyrating` | 按评分的使用率 | 分数段选用率 | Elo-bracket chart label aligned to the consistent Rating term 分数 and clarified as 分数段选用率 (play rate by rating bracket). |
| `building.section.economy` | 环保 | 经济类 | “Eco” (economy) was mistranslated as 环保 (environmental protection); the section is 经济类 (economy buildings). |
| `building.section.special` | 特别 | 特殊类 | Special section label rendered 特殊类 for parallel structure with the other section labels. |
| `building.section.walls` | 墙 | 城墙 | Wall section label uses 城墙 rather than the single-character 墙. |
| `building.section.gates` | 盖茨 | 城门 | “Gates” was transliterated as 盖茨 (surname); the section is 城门 (gates). |
| `about.heading.createdby` | 由...制作 | 作者 | “Created by” header rendered concisely as 作者 instead of the literal 由...制作. |
| `about.heading.version` | 版 | 版本 | Version header completed to 版本; 版 was incomplete. |
| `about.heading.source` | 资源 | 来源 | “Source” here means data source, rendered 来源; 资源 was the wrong sense. |
| `changelogsnackbar.appupdated` | 应用程式已更新。 | 应用已更新。 | Simplified Chinese wording: 应用程式 (Taiwan-style) → 应用; keeps the snackbar message natural. |
| `updatesnackbar.update.updateavailableinstore` | 更新{version} in {store}！ | 版本 {version} 已可在 {store} 更新！ | Restructured into a natural Simplified Chinese sentence while keeping the {version} and {store} placeholders intact. |
| `updatesnackbar.store.ios` | 应用商店 | App Store | App Store is kept as the official platform brand name. |
| `updatesnackbar.store.android` | 应用商店 | Play Store | Play Store is kept as the official platform brand name. |
| `lobbies.search.placeholder` | 名称，地图，玩家 | 名称，地图，游戏模式，服务器，玩家 | The placeholder listed only name/map/player; the omitted game mode and server fields from the English were restored. |
| `push.error.noaccount` | 无法检索帐户。 | 无法获取账号。 | “检索帐户” was awkward; standard wording 无法获取账号, with 帐户→账号. |
| `push.heading.troubleshoot` | 疑难排解资讯 | 故障排查信息 | Regional wording 疑难排解资讯 → 故障排查信息, matching mainland Simplified UI conventions. |
| `errors.title` | 失误 | 错误 | “Errors” was mistranslated as 失误 (mistakes); the header is 错误 (errors). |
| `unit.section.siege` | 围城 | 攻城武器 | Siege unit section uses 攻城武器; 围城 was the literal rendering. |
| `unit.section.trade` | 贸易方式 | 贸易 | Trade section rendered 贸易; 贸易方式 added an unnecessary “type” sense. |
| `unit.section.monk` | 僧 | 僧侣 | Monk section uses the standard 僧侣; the single 僧 was incomplete. |
| `unit.heading.upgrades` | 升级版 | 升级 | Upgrades header rendered 升级; 升级版 implied an upgraded variant. |
| `unit.heading.upgradedfrom` | 从升级 | 升级自 | “Upgraded from” rendered 升级自, a natural source-unit label; 从升级 was ungrammatical. |
| `unit.stats.heading.range` | 范围 | 射程 | Unit Range is 射程 in AoE2 terminology; 范围 was the generic literal term. |
| `unit.stats.heading.accuracy` | 准确性 | 准确度 | The official accuracy term is 准确度; 准确性 was not the standard term. |
| `unit.stats.heading.armour` | 盔甲 | 护甲 | Armour is 护甲 in AoE2 terminology; 盔甲 was the generic literal term. |
| `unit.stats.heading.garrisoncapacity` | 驻军容量 | 驻扎容量 | Garrison Capacity rendered 驻扎容量; 驻军容量 implied a stationed garrison rather than garrison slots. |
| `tips.item.heading.gatheringefficiently` | 高效聚集 | 高效采集 | Gathering was mistranslated as 聚集 (gather crowd); the tip is about resource gathering, 高效采集. |
| `tips.item.heading.savevillagerfromboar` | 从野猪救村民 | 救出野猪攻击下的村民 | Clarified as 救出野猪攻击下的村民 (rescue the villager from the boar attack), removing the abrupt 从野猪救村民. |
| `tips.item.heading.autoscout` | 童军 | 自动侦察 | “Autoscout” was mistranslated as 童军 (scout troop); the feature is automatic scouting, 自动侦察. |
| `tips.item.heading.blacksmithupgrades` | 铁匠升级 | 铁匠铺升级 | Blacksmith is 铁匠铺 in AoE2 terminology; the upgrade header 铁匠铺升级 completes the building name. |
| `tips.item.note.automaticfarmseeding` | 使用自动播种自动播种新农场 | 开启自动播种，即可在农田耗尽后自动补种。 | The duplicate 自动播种 wording was rewritten into a natural sentence: enable auto-seeding to replant farms once they run out. |
| `tips.item.note.blacksmithupgrades` | 对于弓箭手，总是先购买攻击升级。对于步兵和卡瓦利，总是先购买防御升级。 | 对于弓箭手，总是先研究攻击升级。对于步兵和骑兵，总是先研究防御升级。 | “Cavalry” was mistransliterated 卡瓦利 → 骑兵; research upgrades in the blacksmith are 研究, not 购买. Both senses corrected. |
| `tips.item.note.selectingallidlevillagers` | 使用Shift +。选择所有闲置的村民。 | 使用 Shift + . 选择所有闲置村民。 | The shortcut punctuation was repaired: Shift + . (period), and the sentence reads 选择所有闲置村民. |
| `tips.item.note.selectingalllandmilitaryunits` | 使用Shift +键，选择所有陆军单位。 | 使用 Shift + , 选择所有陆地军事单位。 | The shortcut comma was restored (Shift + ,) and 陆军单位 → 陆地军事单位 matches the English “land military units”. |
| `tips.item.note.donotstockpileresources` | 始终尝试消耗您拥有的资源，但要节省资源以备不时之需。 | 除为进入下一个时代留存资源外，尽量花掉现有资源。 | The original Chinese added “save for a rainy day”, which the English does not say; corrected to: spend resources unless saving up to advance to the next age. |
| `techtree.type.full` | 充分 | 完整 | “Full” tech tree type rendered 完整; 充分 was the wrong sense. |
| `techtree.heading.blacksmith` | 铁匠 | 铁匠铺 | Blacksmith building name completed to 铁匠铺. |
| `techtree.heading.siege` | 围城 | 攻城武器 | Siege section 围城 → 攻城武器, matching the unit section term. |
| `settings.title` | 设定值 | 设置 | Settings rendered 设置; 设定值 was non-standard. |
| `settings.darkmode.note` | （构建订单指南除外） | （胜率图表除外） | The note actually reads “(except winrates)”; the prior 构建订单指南除外 came from an unrelated English string and was corrected to 胜率图表除外. |
| `settings.pushnotifications.note` | 当您跟随的玩家开始游戏时，接收推送通知。 | 您关注的玩家开始游戏时，接收推送通知。 | Follow terminology 跟随→关注; sentence aligned to 您关注的玩家开始游戏时. |
| `settings.language.note` | （构建订单指南除外） | （开局流程指南除外） | Build Order is 开局流程; the earlier mistranslation 构建订单指南 was corrected to 开局流程指南. |
| `feed.follow.follow` | 跟随 | 关注 | Follow action 跟随 → 关注, matching the profile Follow terminology. |
| `feed.following.title` | 以下 | 已关注 | “Following” was mistranslated as 以下 (below); the feed title is 已关注 (followed). |
| `feed.following.info.1` | 跟随玩家查看他们的比赛历史。 | 关注玩家后即可查看其对局记录。 | Follow=关注; match history=对局记录; sentence aligned to 关注玩家后即可查看其对局记录. |
| `feed.following.info.2` | 单击+按钮跟随玩家。 | 点击 + 按钮关注玩家。 | Follow=关注; the CTA now reads 点击 + 按钮关注玩家. |
| `footer.help` | 救命 | 帮助 | “Help” was mistranslated as 救命 (call for help); the footer link is 帮助 (Help). |
| `footer.settings` | 设定值 | 设置 | Settings footer label 设定值 → 设置. |
| `checkbox.active` | 活性 | 已启用 | Active checkbox state rendered 已启用; 活性 was the literal wrong sense. |
| `checkbox.inactive` | 不活跃 | 未启用 | Inactive checkbox state rendered 未启用; 不活跃 described a player rather than a control state. |
| `clan.title` | 战队 {clan} | 公会 {clan} | Clan title 战队 {clan} → 公会 {clan}, matching the Clan terminology used elsewhere. |
| `breadcrumbs.clans` | 战队 | 公会 | Clans breadcrumb 战队 → 公会, matching the Clan terminology used elsewhere. |
| `matchanalysis.buildorder.title` | 建造顺序 | 开局流程 | Build Order is 开局流程 in the app’s consistent terminology; 建造顺序 was the literal rendering. |
| `enum.unitclass.antileitis` | 抗白血病 | 烈堤司特殊攻击 | “Leitis” was misread as the medical term “anti-leukemia”; the corrected label refers to the Leitis special-attack unit, using the community unit name 烈堤司 and marking the armor-piercing charge attack. |
| `enum.unitclass.skirmishers` | 散兵 | 掷矛手系 | 散兵 reads as a generic light-infantry term and does not fit this attack-target category; 系 (line/class) conveys the grouped set of units, without claiming every member is a skirmisher. |
| `unit.effect.accuracy` | 命中率 | 准确度 | Aligns the effect-layer label with the existing accuracy header, so the same attribute is not rendered as two competing Chinese terms (准确度 vs 命中率). |
| `matchanalysis.upload.badgeinfo` | 根据玩家上传的录像分析。已与本场比赛的玩家、文明、队伍和结果核对。 | 根据玩家上传的录像分析。已与本场对局的玩家、文明、队伍和结果核对。 | On the match-analysis page, the Match term 比赛 is aligned to 对局 for consistency with other analysis/history pages. |
| `matchanalysis.upload.nomatch` | 它与我们数据库中的任何对局都不匹配，因此未关联到任何比赛。 | 它与我们数据库中的任何对局都不匹配，因此未关联到任何对局。 | The old sentence mixed 对局 and 比赛; the revised version uses 对局 consistently on the analysis page. |
| `matches.currentfollowing.lobbies` | 房间 | 大厅 | The lobby list label is aligned to 大厅, matching the existing lobby wording, instead of the generic 房间. |
| `enum.unitclass.fireships` | 火船 | 喷火船 | The official AoE2 unit term for the Fire Ship line is 喷火船; the class label was aligned to the official unit term instead of the generic 火船. |
| `builds.step.research` | 研发 | 研究 | Research in the tech-tree/build-order sense is 研究 (research a technology); 研发 (R&D) was the wrong UI verb. |
| `builds.step.ageup` | 研发 | 研究 | The age-up step action is 研究, aligned to the standard tech-research verb. |
| `push.heading.account` | 帐户 | 账号 | Standard Simplified UI wording is 账号; 帐户 is a non-standard variant in this account-heading context. |
| `main.stats.footer.note` | 基于已知结果的匹配 | 基于已有结果的对局 | Match in the match-history/stats sense is 对局; 匹配 treated the word as “matching”, which the English does not say. |
| `enum.unitclass.boars` | 公猪 | 野猪 | The official AoE2 category Boars is 野猪; 公猪 was the literal gendered reading. |
| `building.section.peopleandscience` | 人与科学 | 民生与科技 | The section members are villagers/economy buildings and technologies; although the English display value is truncated to “Science”, the key name and member list justify 民生与科技. |
| `unit.section.archer` | 射手 | 步弓手 | The official category/unit term for the archer line is 步弓手; 射手 was the generic literal term. |
| `techtree.heading.archer` | 射手 | 步弓手 | The tech-tree archer heading uses the official 步弓手, keeping the two Archer sections consistent. |
| `matches.queueing.searching` | — (no translation) | 正在寻找对局 | Added the missing Simplified Chinese translation; the same wording covers the single-player state. |
| `matches.queueing.searching.plural` | — (no translation) | 正在寻找对局 | Added the missing translation; reuses the singular wording for the multi-player state. |
| `matches.queueing.you` | — (no translation) | 你 | Added the missing translation; the label for the current player in the queue row. |
| `matches.queueing.matched` | — (no translation) | 已找到对局 | Added the missing Simplified Chinese translation. |
| `matches.queueing.matched.plural` | — (no translation) | 已找到对局 | Added the missing translation; reuses the single-player wording for the multi-player state. |
| `matches.queueing.since` | — (no translation) | 上次排队 {time} | Added the missing translation; the supplied time suffix is kept, with no extra “ago” marker. |
| `matches.currentfollowing.queueing` | — (no translation) | 排队中 | Added the missing translation; section label on the followed-players page. |
| `matches.currentfollowing.queueing.empty` | — (no translation) | 你关注的玩家当前未在排队。 | Added the missing empty-state translation. |
| `maps.poll.none` | — (no translation) | 暂无投票 | Added the missing translation; distinguishes the no-poll state from the “no poll results” message. |
| `maps.poll.won` | — (no translation) | 已进入新地图池 | Added the missing translation for the map that has won its poll and entered the new pool. |
| `account.relic.link.token` | — (no translation) | aoe2companion.com 验证 {token} | Added the missing translation; the domain and {token} placeholder are preserved, only “verify” is translated. |
| `search.placeholder.playersOrMatch` | — (no translation) | 玩家名称 / 对局 ID | Added the missing translation for the player-name / match-ID search field. |
| `main.matches.showall` | — (no translation) | 显示全部 {games} 局 | Added the missing translation; consistent with the existing card games wording. |
| `profilecard.inactive` | — (no translation) | 不活跃 | Added the missing translation; matches the “inactive” wording already used in the rule text. |
| `profilecard.lastplayed` | — (no translation) | 最近游玩 {time} | Added the missing translation; the supplied time suffix is kept, with no extra “ago” marker. |
| `profileleaderboards.showinactive` | — (no translation) | 显示 {count} 名不活跃玩家 | Added the missing translation; paired with the hide-inactive action, with “players” included. |
| `profileleaderboards.hideinactive` | — (no translation) | 隐藏不活跃玩家 | Added the missing translation; paired with the show-inactive action. |
| `matchanalysis.buildorder.all` | — (no translation) | 全部 | Added the missing translation for the “All” filter option. |
| `matchanalysis.buildorder.military` | — (no translation) | 军事 | Added the missing translation, matching the existing military-section wording. |

## Proposed Changes Requiring Upstream Support

The following items have a confirmed Simplified Chinese direction, but cannot be implemented in `zh-hans.json` alone. They depend on an upstream key or source change; they are not pending translation review.

### Shared Pierce terminology key

- **Key:** `unit.stats.heading.pierce`
- **Issue:** The same translation key is currently used for two different statistical contexts:
  - Attack statistics: the label should be translated as 远程.
  - Armour statistics: the label should be translated as 远程护甲.
- The key is shared by attack and armour rows in both unit and building statistics. A single Chinese translation cannot accurately represent both meanings.
- **Requested upstream change:** Split the shared key into separate attack and armour keys, allowing Simplified Chinese to provide the appropriate translation for each context.

## Scope

- Simplified Chinese (`zh-hans`) only.
- AoE2-related localization only.
- Implemented changes touch no application source code; the proposed upstream changes describe structural splits requested from maintainers.
