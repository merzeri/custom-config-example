import { withStyles } from '@ellucian/react-design-system/core/styles';
import { spacing40 } from '@ellucian/react-design-system/core/styles/tokens';
import { 
    Avatar,
    List,
    ListItemAvatar,
    ListItemButton,
    ListItemText
 } from '@ellucian/react-design-system/core';
import PropTypes from 'prop-types';
import React from 'react';

const styles = () => ({
    card: {
        marginTop: 0,
        marginRight: spacing40,
        marginBottom: 0,
        marginLeft: spacing40
    },
    iconImage: {
        objectFit: 'fill'
    },
    iconContainer: {
        backgroundColor: '#ffffff00',
        overflow: 'visible',
    },
});

const LogoTemplate = (props) => {
    const { 
        classes,
        cardInfo: {
            configuration: {
                customConfiguration
            },
        cardId
        },
        userInfo: {
            roles
        }
    } = props;

    // This avoids an error being thrown on new card previews before anything's added
    const links = customConfiguration ? customConfiguration.links : [];

    return (
        <div className={classes.card}>
            <List>
                {links.filter(l => (l.roles && l.roles.length > 0) 
                    // Roles added later needs to be accounted for, some cards/links may not have that property
                    // So if it's there and has more than 1 item, filter using user roles, otherwise allow the link
                    ? roles.some(r => l.roles.includes(r)) : true)
                    // Then map the filtered result 
                    .map((link,index) =>(
                    <ListItemButton
                        key={`card${cardId}link${index}`}
                        component="a"
                        href={link.url}
                        divider={(index+1 < links.length)}
                    >
                        <ListItemAvatar>
                            <Avatar
                                classes={{root: classes.iconContainer, img: classes.iconImage}}
                                src={link.imgData}
                                alt={link.text} />
                        </ListItemAvatar>
                        <ListItemText primary={link.text} />
                    </ListItemButton>
                ))}
            </List>
        </div>
    );
};

LogoTemplate.propTypes = {
    classes: PropTypes.object.isRequired,
    cardInfo: PropTypes.object.isRequired,
    userInfo: PropTypes.object.isRequired
};

export default withStyles(styles)(LogoTemplate);