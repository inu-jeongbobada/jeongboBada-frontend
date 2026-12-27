import { useRef, useState } from "react";
import { CircleAlert, Heart, Pencil, Trash2 } from "lucide-react";

import cx from "../course-list/cx";
import EditDoneModal from "./EditDoneModal";
import EditReviewModal from "./EditReviewModal";
import ReportModal from "./ReportModal";
import styles from "./ReviewCard.module.css";

// 강의 후기 한 개
// - 다른 사람 후기: 신고 버튼
// - 내가 쓴 후기(review.isMine): 수정 / 삭제 버튼
// - onEdit(바뀐 내용): 수정 창에서 수정 완료를 누르면 호출
// - onToggleLike(): 공감 누르기/취소 (공감 여부·수는 review.isLiked, review.likes로 받음)
// - compact: 공감 버튼까지 윗줄에 모은 낮은 카드 (후기 전체 목록 창에서 한 화면에 더 많이 보이도록)
export default function ReviewCard({
  course,
  review,
  anonymousNumber,
  onEdit,
  onDelete,
  onToggleLike,
  compact = false,
}) {
  const likeButtonRef = useRef(null);
  const [isReported, setIsReported] = useState(false);
  const [reportStep, setReportStep] = useState(null); // null(닫힘) | "confirm" | "done"
  const reportButtonRef = useRef(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isEditDone, setIsEditDone] = useState(false);
  const editButtonRef = useRef(null);

  const writer = review.isMine ? "내가 작성한 글" : `익명 ${anonymousNumber}`;

  // 공감순 정렬이면 누른 뒤 카드 위치가 바뀌므로, 포커스가 공감 버튼에 남아 있게 다시 잡아 줌
  const handleLike = () => {
    onToggleLike();
    setTimeout(() => likeButtonRef.current?.focus());
  };

  // API 연동 전: 신고 요청 대신 화면 상태만 바꿈
  const confirmReport = () => {
    setIsReported(true);
    setReportStep("done");
  };

  // 수정 창을 닫으면 수정 버튼으로 포커스를 돌려줌
  const closeEdit = () => {
    setIsEditing(false);
    setTimeout(() => editButtonRef.current?.focus());
  };

  // 저장하면 수정 창을 닫고 수정 완료 창을 띄움
  const saveEdit = (content) => {
    onEdit(content);
    setIsEditing(false);
    setIsEditDone(true);
  };

  // 수정 완료 창을 닫으면 수정 버튼으로 포커스를 돌려줌
  const closeEditDone = () => {
    setIsEditDone(false);
    setTimeout(() => editButtonRef.current?.focus());
  };

  // 창을 닫으면 (아직 신고 전일 때) 신고 버튼으로 포커스를 돌려줌
  const closeReport = () => {
    setReportStep(null);
    if (!isReported) setTimeout(() => reportButtonRef.current?.focus());
  };

  // 수정·삭제 또는 신고 버튼
  const actionButtons = review.isMine ? (
    <div className={styles.ownerActions}>
      <button
        type="button"
        ref={editButtonRef}
        className={cx(styles.actionButton, styles.dark)}
        onClick={() => setIsEditing(true)}
      >
        수정
        <Pencil size={16} strokeWidth={1.5} aria-hidden="true" />
      </button>
      <button type="button" className={cx(styles.actionButton, styles.dark)} onClick={onDelete}>
        삭제
        <Trash2 size={16} strokeWidth={1.5} aria-hidden="true" />
      </button>
    </div>
  ) : (
    <button
      type="button"
      ref={reportButtonRef}
      className={cx(styles.actionButton, reportStep && styles.pressed)}
      onClick={() => setReportStep("confirm")}
      disabled={isReported}
    >
      {isReported ? "신고됨" : "신고"}
      <CircleAlert size={18} strokeWidth={1.5} aria-hidden="true" />
    </button>
  );

  // 내 후기는 공감 수만 글자로, 다른 사람 후기는 누를 수 있는 공감 버튼
  const likeButton = review.isMine ? (
    // 공감 버튼과 같은 크기·글자 위치가 되도록 같은 스타일 + 보이지 않는 하트 자리
    <span className={cx(styles.actionButton, styles.likeCount)}>
      공감 {review.likes}
      <Heart size={18} strokeWidth={1.5} className={styles.hiddenIcon} aria-hidden="true" />
    </span>
  ) : (
    <button
      type="button"
      ref={likeButtonRef}
      className={cx(styles.actionButton, review.isLiked && styles.liked)}
      aria-pressed={review.isLiked}
      onClick={handleLike}
    >
      공감 {review.likes}
      <Heart size={18} strokeWidth={1.5} fill={review.isLiked ? "currentColor" : "#ddd"} aria-hidden="true" />
    </button>
  );

  return (
    <article className={cx(styles.card, compact && styles.compact)}>
      <div className={styles.top}>
        <p className={styles.info}>
          {writer} / {review.semester} / 평점 {review.rating}점
        </p>
        {compact ? (
          <div className={styles.compactActions}>
            {actionButtons}
            {likeButton}
          </div>
        ) : (
          actionButtons
        )}
      </div>

      <p className={styles.content}>{review.content}</p>

      {!compact && <div className={styles.bottom}>{likeButton}</div>}
      {isEditing && (
        <EditReviewModal
          course={course}
          review={review}
          writerLabel={writer}
          onSave={saveEdit}
          onClose={closeEdit}
        />
      )}
      {isEditDone && (
        <EditDoneModal
          reviewLabel={`${writer} / ${review.semester} / 평점 ${review.rating}점`}
          onClose={closeEditDone}
        />
      )}
      {reportStep && (
        <ReportModal
          step={reportStep}
          reviewLabel={`${writer} / ${review.semester}`}
          onConfirm={confirmReport}
          onClose={closeReport}
        />
      )}
    </article>
  );
}
