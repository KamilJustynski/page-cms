export class FileTooLargeError extends Error {
  constructor(maxBytes: number) {
    super(`The file must be at most ${maxBytes / 1024 / 1024} MB.`);
    this.name = "FileTooLargeError";
    Object.setPrototypeOf(this, FileTooLargeError.prototype);
  }
}

export class UnsupportedFileError extends Error {
  constructor() {
    super("The file must be a PNG, JPEG or WebP image.");
    this.name = "UnsupportedFileError";
    Object.setPrototypeOf(this, UnsupportedFileError.prototype);
  }
}

export class ForbiddenError extends Error {
  constructor() {
    super("Only an administrator can do this.");
    this.name = "ForbiddenError";
    Object.setPrototypeOf(this, ForbiddenError.prototype);
  }
}

export class SlugConflictError extends Error {
  constructor(public readonly slug: string) {
    super(
      `The slug "${slug}" is already taken. Please choose a different slug.`,
    );
    this.name = `SlugConflictError`;
    Object.setPrototypeOf(this, SlugConflictError.prototype);
  }
}

export class SlugLockedError extends Error {
  constructor() {
    super(
      `The slug of a published page cannot be changed. ` +
        `Change the page's status first, then update the slug.`,
    );
    this.name = "SlugLockedError";
    Object.setPrototypeOf(this, SlugLockedError.prototype);
  }
}

export class BlockTypeMismatchError extends Error {
  constructor(
    public readonly existingType: string,
    public readonly updatesType: string,
  ) {
    super(
      `Cannot change a block's type from "${existingType}" to "${updatesType}". ` +
        `Delete the block and create a new one instead.`,
    );
    this.name = "BlockTypeMismatchError";
    Object.setPrototypeOf(this, BlockTypeMismatchError.prototype);
  }
}

export class BlockOrderMismatchError extends Error {
  constructor(public readonly pageId: string) {
    super(
      `The submitted block order does not match the blocks on this page. ` +
        `Send every block of the page exactly once, in the desired order.`,
    );
    this.name = "BlockOrderMismatchError";
    Object.setPrototypeOf(this, BlockOrderMismatchError.prototype);
  }
}

export class PageOrderMismatchError extends Error {
  constructor() {
    super(
      `The submitted order does not match the pages of this site. ` +
        `Send every page of the site exactly once, in the desired order.`,
    );
    this.name = "PageOrderMismatchError";
    Object.setPrototypeOf(this, PageOrderMismatchError.prototype);
  }
}
