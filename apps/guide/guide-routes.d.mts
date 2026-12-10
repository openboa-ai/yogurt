export interface GuidePageRoute {
  readonly id: string;
  readonly path: string;
  readonly alias?: string;
  readonly legacy: string;
  readonly title: string;
  readonly detail?: boolean | readonly string[];
  readonly retired?: boolean;
  readonly parent?: string;
}

export declare const guidePages: readonly GuidePageRoute[];
export declare const guideAliases: Readonly<Record<string, string>>;
export declare function matchGuidePath(pathname: string): GuidePageRoute | undefined;
export declare function canonicalGuideUrl(url: URL): string | null;
