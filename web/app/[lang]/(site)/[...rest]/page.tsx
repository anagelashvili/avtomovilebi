import { notFound } from "next/navigation";

/** Any address without a page: our 404, in the visitor's language. */
export default function UnknownPage() {
  notFound();
}
