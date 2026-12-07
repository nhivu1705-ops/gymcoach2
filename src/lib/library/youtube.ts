// Link video hướng dẫn YouTube cho từng bài tập.
// Ưu tiên ID video cụ thể nếu đã kiểm tra; chưa có thì mở trang tìm kiếm theo tên bài để không dẫn tới video sai.

const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/;

export function youtubeSearchUrl(query: string): string {
  const params = new URLSearchParams({ search_query: query });
  return `https://www.youtube.com/results?${params.toString()}`;
}

export function tutorialUrl(exercise: { nameEn: string; youtubeId?: string }): string {
  if (exercise.youtubeId && VIDEO_ID.test(exercise.youtubeId)) {
    return `https://www.youtube.com/watch?v=${exercise.youtubeId}`;
  }
  return youtubeSearchUrl(`${exercise.nameEn} exercise proper form tutorial`);
}
