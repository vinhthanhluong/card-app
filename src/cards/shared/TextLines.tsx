import { Fragment } from "react";
import { textLines } from "./acf";

/** Hiện field Text Area của ACF dưới dạng chữ, giữ xuống dòng (xem textLines) */
export default function TextLines({ value }: { value?: string | null }) {
  return textLines(value).map((line, i) => (
    <Fragment key={i}>
      {i ? <br /> : null}
      {line}
    </Fragment>
  ));
}
