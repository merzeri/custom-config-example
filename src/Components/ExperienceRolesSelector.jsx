import React from 'react';
import PropTypes from 'prop-types';
import { Dropdown, DropdownItem } from '@ellucian/react-design-system/core';

const ExperienceRolesSelector = props => {
    const experienceRoles = [
        'STUDENT',
        'EMPLOYEE',
        'FACULTY'
    ];
    const {
        id,
        className = null,
        label,
        onBlur,
        onChange,
        value = []
    } = props;
    const passThruProps = {
        id, className, label, onBlur, onChange, value, 'multiple': true, 'autoWidth': true
    };
    return (
        <Dropdown {...passThruProps}>
            {experienceRoles.map(role => (
                <DropdownItem
                    key={`${id}_${role}_key`}
                    label={role}
                    value={role} />
            ))}
        </Dropdown>
    );
};

ExperienceRolesSelector.propTypes = {
    id: PropTypes.string.isRequired,
    className: PropTypes.string,
    label: PropTypes.string.isRequired,
    onBlur: PropTypes.func.isRequired,
    onChange: PropTypes.func.isRequired,
    value: PropTypes.array
};

export default ExperienceRolesSelector;
