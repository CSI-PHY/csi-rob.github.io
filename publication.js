export const publication = Object.freeze({"version": "2026-12-01.1", "videos_withdrawn": true, "legacy_publishers_paused": true, "reason": "Historical results used simulator-only information and are not sensor-only evidence.", "harness_version": "6.1.0", "sensor_only_release": false, "sam_position_branch": "sy77777en/libero-sam31-position", "sam_position_commit": "f7a9d56519f73bdee4ae5d6a8dd93c89bc7c1692", "sam_position_classification": "partial_gt_position_ablation"});
export const withdrawalNotice = "历史视频已撤下：旧实验使用了仿真额外信息，保留的记录和成绩仅供审计，不能作为 sensor-only 结果。Harness 基线仍为 6.1.0；SAM 3.1 分支只是位置消融，仍有 GT 依赖。自动发布已暂停。";
export function isVideo(file) { return file?.type?.startsWith("video/") || /\.(mp4|webm|mov|mkv|avi)$/i.test(file?.name || ""); }
export function sanitizeVault(state) {
 if (!publication.videos_withdrawn) return;
 for (const stage of state.stages || []) stage.files = (stage.files || []).filter(f => !isVideo(f));
 for (const entry of state.episodes || []) { delete entry.video; delete entry.videoFile; }
}
