/**
 * The digest of the PCI frame page this build of plate writes (`framePage` in
 * `#plate/ui/portable-custom/frame-page.ts`), one constant both sides of the frame protocol take
 * from this module: the page writes it into its boot, and the island sends it in its `load`
 * (`PageLoad` in `#plate/ui/portable-custom/protocol.ts`). A boot refuses a `load` whose digest is
 * not its own, by the closed cause `stale`, so a tab opened before the host served a new frame page
 * fails by name, never by a protocol it half speaks.
 *
 * It is a constant, never computed where it is read: the island and the page are bundled apart, so
 * each would hash a different text of the boot, and the browser has no synchronous SHA-256. The
 * frame-boot test holds it to the page's HTML (`frame-boot.test.ts` in plate), so a change to the
 * boot or the page that leaves it as it was fails there, naming the digest to write.
 *
 * @module
 */

/**
 * The SHA-256, in lowercase hexadecimal, of the frame page's HTML as `framePage` writes it from
 * plate's source with its types stripped as Node strips them, its own digest written as the empty
 * string.
 */
export const frameDigest = "eaf92923e0b2d079dd6876c321b7a4147ca6bb791a46447a17f8326a0934988e";
