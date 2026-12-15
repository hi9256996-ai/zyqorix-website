# ZYQORIX Firestore Security Specification

## 1. Data Invariants
1. **Default Deny**: All unmatched paths deny read and write operations.
2. **User Profiles (`/users/{userId}`)**: Only the authenticated, email-verified user whose `request.auth.uid == userId` may read, create, update, or delete their own profile. No collection listing is allowed. `uid` and `createdAt` are immutable after creation; `createdAt`/`updatedAt` must match `request.time`.
3. **Emblem Designs (`/emblems/{emblemId}`)**: Only the authenticated, email-verified owner (`resource.data.ownerId == request.auth.uid`) may get, list, create, update, or delete their saved layered SVG designs. `ownerId` and `createdAt` are immutable after creation.
4. **Support Inquiries (`/inquiries/{inquiryId}`)**: Contains PII (`senderEmail`). Only the authenticated, email-verified owner (`resource.data.ownerId == request.auth.uid`) may create, get, list, or delete their own inquiries. Updates are disabled to preserve immutable submission records (`status` is strictly `"submitted"`).

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated Create on `/emblems/test1`**: `request.auth == null` -> DENIED.
2. **Unverified Email Create on `/users/{uid}`**: `request.auth.token.email_verified == false` -> DENIED.
3. **Identity Spoofing on `/emblems/e1`**: `ownerId` set to another user's UID -> DENIED.
4. **Shadow Field Injection on `/users/{uid}`**: Adding ghost field `isAdmin: true` -> DENIED by `hasOnly`.
5. **Shadow Field Injection on `/emblems/e1`**: Adding ghost field `featured: true` -> DENIED by `hasOnly`.
6. **ID Poisoning on `/emblems/{badId}`**: Path variable containing spaces or `> 128` chars -> DENIED by `isValidId`.
7. **Timestamp Forgery on `/inquiries/inq1`**: Client sends past `createdAt` instead of `request.time` -> DENIED.
8. **Immutable Field Mutation on `/emblems/e1`**: Attempting to modify `ownerId` or `createdAt` on update -> DENIED by `affectedKeys().hasOnly(...)` and immutability check.
9. **PII Cross-User Read on `/inquiries/inq1`**: Authenticated non-owner reads another user's inquiry containing `senderEmail` -> DENIED.
10. **Blanket List Scraping on `/emblems`**: Querying `/emblems` without scoping to `ownerId == request.auth.uid` -> DENIED by `allow list` checking `resource.data.ownerId == request.auth.uid`.
11. **Value Poisoning / Size Exhaustion on `/inquiries/inq1`**: `message` exceeding `1500` characters or `svgContent` exceeding `250000` characters -> DENIED.
12. **Status Tampering on `/inquiries/inq1`**: Attempting to create with `status: "approved"` or update `status` -> DENIED.
