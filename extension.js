module.exports = {
    name: 'LogoTemplate',
    publisher: 'Auburn University',
    cards: [{
        type: 'LogoTemplate',
        source: './src/cards/LogoTemplate.jsx',
        displayCardType: 'Logo Template',
        template: {
            icon: 'archive',
            title: 'Logo Template',
            description: 'Allows for uploading graphics to pair with links for stylized shortcuts',
        },
        customConfiguration: {
            source: './src/config/LogoTemplateConfig.jsx'
        }
    }]
};