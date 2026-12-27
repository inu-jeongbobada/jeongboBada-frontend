import { MessageCircle } from "lucide-react";
import { openSupportChat } from "../../../utils/support";
import styles from "../ResetPw.module.css";

export default function SupportButton({
  children = "카카오톡 오픈채팅으로 문의하기",
}) {
  return (
    <button
      type="button"
      className={styles.supportButton}
      onClick={openSupportChat}
    >
      <MessageCircle size={17} />
      {children}
    </button>
  );
}
