import styles from "./GuideEditorial.module.css";

// HTML is sanitized on the server by guideBodyWithHeadings.
export default function GuideEditorialBody({ html }: { html: string }) {
  return <div className={styles.body} dangerouslySetInnerHTML={{ __html: html }} />;
}
