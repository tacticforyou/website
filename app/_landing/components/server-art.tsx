import "server-only";

import {
  Art as ArtImage,
  portraitProps,
  type ArtProps,
  type PortraitProps,
} from "./art";
import { initialArtwork } from "./initial-artwork";

export function Art(props: ArtProps) {
  const preview = props.eager ? initialArtwork[props.name] : undefined;
  return <ArtImage {...props} preview={preview} />;
}

export function Portrait(props: PortraitProps) {
  return <Art {...portraitProps(props)} />;
}
