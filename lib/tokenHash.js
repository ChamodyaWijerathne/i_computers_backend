import { createHash } from "node:crypto";

export default function hashToken(token) {
	return createHash("sha256").update(token).digest("hex");
}
