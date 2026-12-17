# Accessibility Toolbar for TYPO3

Frontend accessibility controls for TYPO3 v13.4+. Installing and activating the extension includes its TypoScript automatically. Fluid renders the toolbar structure and uses the Bootstrap icons supplied by `iconpack_bootstrap`; JavaScript only handles interactions and saved states. The launcher appears on the left by default.

The toolbar uses a neutral gray palette with one accent color. The accent is read from the CSS custom property `--at-brand-color` (fallback `#505050`); the launcher, heading, close control and button labels use it while the control surfaces stay neutral gray. Set `--at-brand-color` in your theme stylesheet (e.g. `:root { --at-brand-color: #0d6efd; }`) or override the colors through the toolbar constants.

## Configuration

Include the extension's TypoScript constants in the site's TypoScript record, then override values in the site package or site TypoScript. For example:

```typoscript
plugin.tx_accessibilitytoolbar.settings {
  enabled = 1
  position = left
  appearance = large
  initiallyOpen = 0
  contrastLevel = AA
  contrastExcludeClasses = no-contrast,decorative
  persistSettings = 1
  persistWithoutConsent = 1
  reportUrl = https://example.org/barrierefreiheit-melden
  enabledFeatures = textSize,contrast,invert,monochrome,lowSaturation,highSaturation,underlineLinks,readableFont,stopAnimations,largeCursor,highlightHeadings,readingGuide,hideImages,report,reset
}
```

Supported settings are defined in `Configuration/TypoScript/constants.typoscript`: position (`left`/`right`), appearance (`large`/`compact`), panel and launcher sizes, z-indexes, offsets, contrast options, persistence, report URL, feature list, initial open state, icon variant, and colors. To align the toolbar to another theme color, set `launcherBackground`, `titleBackground`, `closeForeground`, `buttonForeground`, and `buttonIconColor` to the same color.

Available feature IDs: `textSize`, `contrast`, `invert`, `monochrome`, `lowSaturation`, `highSaturation`, `underlineLinks`, `readableFont`, `stopAnimations`, `largeCursor`, `highlightHeadings`, `readingGuide`, `hideImages`, `report`, and `reset`.

The report button is only rendered if a `reportUrl` is set. Persistence uses browser local storage and can be disabled with `persistSettings = 0`. If `persistWithoutConsent = 0`, settings are not stored by this version.

## Translations

All labels are in `Resources/Private/Language/locallang.xlf` (English) with a German translation in `de.locallang.xlf`. To add another language or change wording for a site, register an override file in your site package's `ext_localconf.php`:

```php
$GLOBALS['TYPO3_CONF_VARS']['SYS']['locallangXMLOverride']['EXT:accessibility_toolbar/Resources/Private/Language/locallang.xlf'][]
    = 'EXT:my_sitepackage/Resources/Private/Language/accessibility_toolbar.xlf';
```

Language variants of the override file (e.g. `fr.accessibility_toolbar.xlf` next to it) are picked up automatically. The labels follow the language of the current site language.

## Notes

This is a set of user-facing display aids. It does not audit or remediate the website, and enabling it does not establish WCAG conformance. Check the result against the site's actual content, components, and accessibility requirements. The contrast exclusion class list is reserved for selective contrast handling; page-specific visual effects may still need theme adjustments.
