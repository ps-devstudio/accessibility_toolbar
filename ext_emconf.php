<?php

declare(strict_types=1);

$EM_CONF[$_EXTKEY] = [
    'title' => 'Accessibility Toolbar',
    'description' => 'Configurable frontend accessibility toolbar for TYPO3 v13+',
    'category' => 'fe',
    'author' => 'Peter Schöne',
    'author_email' => 'mail@ps-devstudio.de',
    'state' => 'beta',
    'version' => '0.1.0',
    'constraints' => [
        'depends' => [
            'typo3' => '13.4.0-13.9.99',
        ],
    ],
];
