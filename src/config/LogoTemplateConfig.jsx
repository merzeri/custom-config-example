import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { withStyles } from '@ellucian/react-design-system/core/styles';
import {
    spacing30,
    colorFillAlertError,
} from '@ellucian/react-design-system/core/styles/tokens';
import { 
    ActionMenu,
    ActionMenuItem,
    IconButton,
    Table,
    TableHead,
    TableRow,
    TableBody,
    TableCell,
    TableEditableCell,
    TableFooter,
    TableToolbar,
    TextField,
    Tooltip,
    Typography,
    ExpansionPanel,
    ExpansionPanelActions,
    ExpansionPanelDetails,
    ExpansionPanelSummary,
    Button
} from '@ellucian/react-design-system/core';
import { WarningTriangle, ArrowUp, ArrowDown, Add, Upload, Close } from '@ellucian/ds-icons/lib';
import ExperienceRolesSelector from '../Components/ExperienceRolesSelector';

const acceptedTypes = ['image/png', 'image/gif', 'image/svg+xml', 'image/webp'];
// These can be used encoded as the attribute of an img element, and are fairly small
const maxSizeKb = 20;
const maxSize = maxSizeKb * 1024; 
// Max filesize avoids long load times when editing as well as forcing smaller images

const styles = theme => ({
    textBox: {
        maxWidth: '300px'
    },
    table: {
        margin: theme.spacing(3),
    },
    name: {
        marginBottom: spacing30,
    },
    typeConfig: {
        margin: theme.spacing(2),
    },
    iconImage: {
        alignSelf: 'left',
        display: 'inline',
        maxWidth: 44,
        maxHeight: 44
    },
    warningIcon: {
        fill: colorFillAlertError
    },
    imgCell: {
        minWidth: 50
    }
});

const LogoTemplateConfig = (props) => {
    const {
        classes,
        cardControl: {
            setCustomConfiguration,
            setIsCustomConfigurationValid
        },
        cardInfo: {
            configuration: {
                customConfiguration
            }
        }
    } = props;
    // If the custom configuration doesn't exist, we'll create an empty state to work with.
    // Custom configurations can even exist for server-side code, but this project focuses on client
    const client = customConfiguration ? customConfiguration.client : undefined;

    // Define a blank link object
    const newLink = {text: '', url: '', imgData: null, roles: []};

    // Set up the state objects our form will utilize
    const [links, setLinks] = useState(client ? client.links : Array(0));
    const [edits, setEdits] = useState(Array(0)); // Used for image upload toggle
    const [errors, setErrors] = useState(Array(0)); // Used to mark a field as having an error

    // Some actions need to be performed as an effect with specific triggers.
    // do an initial validation when the custom configuration first mounts; this is to catch
    // required-field errors, which wouldn't otherwise appear until the required fields are
    // interacted with
    useEffect(() => {
        updateCustomConfigVerification();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

     // update the custom configuration whenever any values change
     useEffect(() => {
        updateCustomConfig();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [links]);

    // Let's set up our handler functions next

    // verify all custom config fields
    const updateCustomConfigVerification = () => {
        const checkFields = ['text','url'];
        let newErrors = Array(0);
        // Loop through each link to check each parameter to ensure they're defined, not null, and not empty.
        links.forEach((link, index) => checkFields.forEach(fieldName => {
            if (link[fieldName] === '' || link[fieldName].length === 0) {
                newErrors.push(`link${index}${fieldName}`);
            }
        }));
        errors.filter(v => v.endsWith('imgData')).forEach(v => newErrors.push(v));
        setErrors(newErrors);

        // register validation errors: whether there's an error, and how many errors there are
        setIsCustomConfigurationValid(newErrors.length === 0, newErrors.length);
    };

    // Save the custom configuration
    const updateCustomConfig = () => {
        const newCustomConfiguration = {
            customConfiguration: {
                client: {
                    links: links,
                    // We could actually add additional fields or settings here
                    // Experience lets you define the name, number, and type of parameter freely
                    // As long as it can flatten to JSON, it will work!
                }
            }
        };
        setJsonClientConfig(getConfig()); // See Below; easily export configuration by serializing for copy/paste
        setCustomConfiguration(newCustomConfiguration);
    };

    // Now we need to handle adding, deleting, and moving links
    const handleAddLink = linkId => () => {
        // We could add at the bottom, but by generating the function using
        // an existing link's index, we can add a new link at arbitrary indices
        let newLinks = links.filter((v,i) => i <= linkId);
        newLinks.push(newLink);
        links.filter((v,i) => i > linkId)
            .forEach((v) => newLinks.push(v));
        setLinks(newLinks);
    };
    const handleDeleteLink = linkId => () => {
        // Filter for every link beside the index, and set.
        const newLinks = links.filter((v,i) => i != linkId);
        setLinks(newLinks);
    };
    const handleMoveLink = (firstLinkId, secondLinkId) => () => {
        // the linkIds represent existing order of the 2 links to swap
        // create an empty list of links
        let newLinks = Array(0);
        // Filter for all links before the lowest-ID moving link
        links.filter((v,i) => i < firstLinkId)
            .forEach((v) => newLinks.push(v));
        // Add higher ID moving link, then lower
        // since whether it's up or down, two are
        // swapping position, simplifying the movement
        newLinks.push(links[secondLinkId]);
        newLinks.push(links[firstLinkId]);
        // Copy all links after the second moving link
        links.filter((v,i) => i > secondLinkId)
            .forEach((v) => newLinks.push(v));
        // Update the links, then save
        setLinks(newLinks);
    };

    // Then, we need to handle editing fields
        // This is a function generator, so you actually pass
    // {handleLinkFieldChange(index,'fieldname')} to onChange and it merely
    // generates the actual function reference that's called onChange.
    const handleLinkFieldChange = (linkId, linkFieldType) => e => {
        let newLinks = links.slice();
        newLinks[linkId][linkFieldType] = e.target.value;
        // newLinks[linkId][linkFieldType] = linkFieldType == 'url' ? e.target.inputValue : e.target.value;
        setLinks(newLinks);
    };
    // And lastly we need to handle uploads.
    // Since we can freely store JSON, we can encode the file to base64 to store
    // 
    const handleUploadImage = (linkId) => e => {
        // 'Uploading' images requires we create a callback action for the file reader, but we need to validate too
        const fieldName = `link${linkId}imgData`;
        const selectedFile = e.target.files[0];
        // maxSize and filetypes are set above, so we'll check those first
        if (selectedFile.size <= maxSize && acceptedTypes.includes(selectedFile.type)) {
            var reader = new FileReader();
            // Our callback doesn't need any variables, since the reader will already contain what we need.
            // Once the file's been loaded into the browser, the FileReader result contains the b64 image.
            reader.onload = () => {
                let newLinks = links.slice();
                newLinks[linkId].imgData =  reader.result;
                setLinks(newLinks);
                setEdits(edits.filter(v => v != fieldName));
                setErrors(errors.filter(v => v != fieldName));
            };
            // With the onload callback set, request the reader to read as a 'data URL', embedable in img tags.
            reader.readAsDataURL(e.target.files[0]);
        } else {
            // If the upload doesn't meet required file type or size, warn the end user by adding an error
            if (!errors.includes(fieldName)) {
                let newErrors = errors.slice();
                newErrors.push(fieldName);
                setErrors(newErrors);
            }
        }
    };
    const toggleEditable = (linkId, field) => () => {
        // Toggles a field as editable with our EditableCell table. This simply turns a field on or off.
        // Right now this is only being used for imgData, but there's no reason it couldn't be used for more.
        const editName = `link${linkId}${field}`;
        let newEdits = Array(0);
        if (edits.includes(editName)) {
            newEdits = edits.filter(v => v != editName);
        } else {
            newEdits = edits.slice();
            newEdits.push(editName);
        }
        setEdits(newEdits);
    };

    // What if we could easily export configuration?
    const getConfig = () => {
        return JSON.stringify({links: links}, null, 4);
    };
    const [jsonClientConfig, setJsonClientConfig] = useState(getConfig());
    const handleUpdateConfigJson = (event) => {
        event.preventDefault();
        // console.log(event);
        try {
            const configData = JSON.parse(jsonClientConfig);
            if (!configData.links.some(l => l.imgData.length > maxSize)) {
                setLinks(configData.links);
            } else {
                console.error('Filesize too big');
            }
        } catch (e) {
            console.log('Unable to write: '+e);
        }
    };
    const handleSetJsonState = (event) => {
        event.preventDefault();
        setJsonClientConfig(event.target.value);
    };

    // With all handler functions defined, we can define the response, a React fragment for Experience.
    return (
        <>
            <Table className={classes.table}>
                <TableHead>
                    <TableRow>
                        <TableCell>Text</TableCell>
                        <TableCell>URL</TableCell>
                        <TableCell>Roles</TableCell>
                        <TableCell>Image</TableCell>
                        <TableCell>Actions</TableCell>
                    </TableRow>
                </TableHead>
                <TableBody>
                    {links.map((link,index) => (
                        <TableRow key={`link${index}row`}>
                            {/* Table editable cells aren't necessarily required, but PDS is equipped to handle textboxes this way */}
                            <TableEditableCell key={`link${index}text_cell`}
                                columnName="Text" edit
                                content={link.text}
                                error={errors.includes(`link${index}text`)} // We'll check the errors list for the item each time
                                editableComponent={
                                    <TextField id={`link${index}text`}
                                        value={link.text}
                                        className={classes.textBox}
                                        // We'll check for errors only when the field is tabbed out of, but update the link value on-the-fly
                                        onBlur={updateCustomConfigVerification}
                                        onChange={handleLinkFieldChange(index,'text')}
                                        fullWidth={true}
                                        // Per PDS documentation, 'small' is the preferred size for TableEditableCells, and looks nicer
                                        size="small"
                                        // We check errors twice because this handles the field, and the table is highlighting for the cell
                                        error={errors.includes(`link${index}text`)} 
                                        maxCharacters={{max: 40, allowOverflow: false}} />
                                } />

                            <TableEditableCell key={`link${index}url_cell`}
                                columnName="URL" edit
                                content={link.url}
                                error={errors.includes(`link${index}url`)}
                                editableComponent={
                                    <TextField id={`link${index}url`}
                                        value={link.url}
                                        className={classes.textBox}
                                        onBlur={updateCustomConfigVerification}
                                        onChange={handleLinkFieldChange(index,'url')}
                                        fullWidth={true}
                                        size="small"
                                        error={errors.includes(`link${index}url`)}
                                        maxCharacters={{max: 120, allowOverflow: true}} />
                                } />
                            
                            <TableEditableCell key={`link${index}roles_cell`}
                                columnName="Roles" edit
                                content={link.roles && link.roles.length > 0 ? link.roles.join(', ') : 'any'}
                                editableComponent={ // As an example, this includes an external reusable component called ExperienceRolesSelector
                                    <ExperienceRolesSelector id={`link${index}roles`}
                                        label="Roles"
                                        value={link.roles}
                                        className={classes.textBox}
                                        onBlur={updateCustomConfigVerification}
                                        onChange={handleLinkFieldChange(index,'roles')} />
                                } />
                            <TableEditableCell key={`link${index}imgData_cell`}
                                columnName="Image"
                                className={classes.imgCell}
                                edit={edits.includes(`link${index}imgData`) || link.imgData == null}
                                error={errors.includes(`link${index}imgData`)}
                                // base64 doesn't make for good reading; why not use an image showing what we've uploaded?
                                content={
                                    <img src={link.imgData} alt={link.text} className={classes.iconImage} />
                                }
                                // When we have this field editable, we'll want to show helper error text on an upload failure.
                                editableComponent={ <>
                                    { errors.includes(`link${index}imgData`) ?
                                        <Typography>Error uploading file. Must be SVG, PNG, WEBP, or GIF of size less than {maxSizeKb} kB.</Typography>
                                        : <></> }
                                    <input 
                                        type="file" 
                                        className="fileInput"
                                        accept={acceptedTypes.join(',')}
                                        onChange={handleUploadImage(index)} />
                                </> } />

                            <TableCell columnName="Actions" key={`link${index}actions_cell`}>
                                {/* ActionMenus are a clean, compact way to store several actions that need not be front/center in a table */}
                                <ActionMenu id={`link${index}actions`}>
                                    <ActionMenuItem
                                        disabled={index == 0} // Don't allow moving upward when it's the first item
                                        onClick={(index > 0) ? handleMoveLink(index-1, index) : {}}>
                                        <ArrowUp />
                                        Move Up
                                    </ActionMenuItem>
                                    <ActionMenuItem
                                        disabled={index == links.length-1} // Don't allowm moving downward when it's the last item
                                        onClick={(index < links.length-1) ? handleMoveLink(index, index+1) : {}}>
                                        <ArrowDown />
                                        Move Down
                                    </ActionMenuItem>
                                    <ActionMenuItem
                                        disabled={link.imgData == null} // Don't allow toggling while no file's uploaded
                                        onClick={toggleEditable(index, 'imgData')}>
                                        {(edits.includes(`link${index}imgData`)) ? // This isn't necessary, but toggles showing/hiding upload button
                                        (<>
                                            <Close />
                                            Cancel Upload
                                        </> ) : ( <>
                                            <Upload />
                                            Upload New Image
                                        </>) }
                                    </ActionMenuItem>
                                    <ActionMenuItem
                                        onClick={handleAddLink(index)}>
                                        <Add />
                                        Add New Link
                                    </ActionMenuItem>
                                    <ActionMenuItem
                                        onClick={handleDeleteLink(index)}>
                                        <WarningTriangle className={classes.warningIcon} />
                                        Delete Link
                                    </ActionMenuItem>
                                </ActionMenu>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
                <TableFooter></TableFooter>
            </Table>
            {/* Lastly, we'll show a footer at the end that includes a simple button to add a link, since it starts empty */}
            <TableToolbar>
                <Tooltip title="Add New" location="footer">
                    <IconButton onClick={handleAddLink(links.length-1)}>
                        <Add />
                    </IconButton>
                </Tooltip>
            </TableToolbar>
            <form onSubmit={handleUpdateConfigJson} name="update_config_json">
                    <ExpansionPanel id="quickconfig_ep">
                        <ExpansionPanelSummary>
                            <Typography variant={'h4'}>Advanced</Typography>
                        </ExpansionPanelSummary>
                        <ExpansionPanelDetails>
                            <TextField 
                                name="config_json"
                                label="Card config"
                                value={jsonClientConfig} 
                                defaultValue={jsonClientConfig}
                                onChange={handleSetJsonState}
                                multiline fullWidth />
                        </ExpansionPanelDetails>
                        <ExpansionPanelActions>
                            <Button type="submit">Save JSON to config</Button>
                        </ExpansionPanelActions>
                    </ExpansionPanel>
                </form>
        </>
    )
}

LogoTemplateConfig.propTypes = {
    cardControl: PropTypes.object,
    cardInfo: PropTypes.object,
    classes: PropTypes.object.isRequired
};

export default withStyles(styles)(LogoTemplateConfig);