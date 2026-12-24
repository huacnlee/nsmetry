/**
 * The real app as the web build at an address: headless runs have no page, so the fixture sets the
 * address a browser would give it (`UrlScheme.url()`) from the test's `host: { params: { page } }`.
 */
import { host, mount, UrlScheme } from "nsh";
import { Root } from "../shell/root";

UrlScheme.setUrl(String(host.params.page));
mount(Root, {});
