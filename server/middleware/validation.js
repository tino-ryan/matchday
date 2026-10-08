// server/middleware/validation.js
const { VALIDATION, USER_ROLES, USER_STATUS, BOOKING_STATUS, REPORT_STATUS } = require('../config/constants');

/**
 * Validate email format
 */
function validateEmail(email) {
  return VALIDATION.EMAIL_REGEX.test(email);
}

/**
 * Validate phone number format
 */
function validatePhone(phone) {
  return VALIDATION.PHONE_REGEX.test(phone);
}

/**
 * Validate user creation data
 */
function validateUserCreation(req, res, next) {
  const { first_name, last_name, email, role } = req.body;
  
  const errors = [];
  
  if (!first_name || first_name.trim().length === 0) {
    errors.push('First name is required');
  }
  
  if (!last_name || last_name.trim().length === 0) {
    errors.push('Last name is required');
  }
  
  if (!email || !validateEmail(email)) {
    errors.push('Valid email is required');
  }
  
  if (!role || !Object.values(USER_ROLES).includes(role)) {
    errors.push(`Role must be one of: ${Object.values(USER_ROLES).join(', ')}`);
  }
  
  if (errors.length > 0) {
    return res.status(400).json({ 
      error: 'Validation failed',
      errors 
    });
  }
  
  next();
}

/**
 * Validate user update data
 */
function validateUserUpdate(req, res, next) {
  const { email, phone, status, role } = req.body;
  
  const errors = [];
  
  if (email && !validateEmail(email)) {
    errors.push('Invalid email format');
  }
  
  if (phone && !validatePhone(phone)) {
    errors.push('Invalid phone number format');
  }
  
  if (status && !Object.values(USER_STATUS).includes(status)) {
    errors.push(`Status must be one of: ${Object.values(USER_STATUS).join(', ')}`);
  }
  
  if (role && !Object.values(USER_ROLES).includes(role)) {
    errors.push(`Role must be one of: ${Object.values(USER_ROLES).join(', ')}`);
  }
  
  if (errors.length > 0) {
    return res.status(400).json({ 
      error: 'Validation failed',
      errors 
    });
  }
  
  next();
}

/**
 * Validate booking creation data
 */
function validateBookingCreation(req, res, next) {
  const { facility_id, start_time, end_time, group_size } = req.body;
  
  const errors = [];
  
  if (!facility_id) {
    errors.push('Facility ID is required');
  }
  
  if (!start_time) {
    errors.push('Start time is required');
  } else {
    const start = new Date(start_time);
    if (isNaN(start.getTime())) {
      errors.push('Invalid start time format');
    }
  }
  
  if (!end_time) {
    errors.push('End time is required');
  } else {
    const end = new Date(end_time);
    if (isNaN(end.getTime())) {
      errors.push('Invalid end time format');
    }
  }
  
  if (start_time && end_time) {
    const start = new Date(start_time);
    const end = new Date(end_time);
    
    if (end <= start) {
      errors.push('End time must be after start time');
    }
    
    const duration = end - start;
    if (duration !== VALIDATION.BOOKING_SLOT_DURATION) {
      errors.push('Booking slots must be exactly 1 hour');
    }
  }
  
  if (!group_size || group_size < 1) {
    errors.push('Group size must be at least 1');
  } else if (group_size > VALIDATION.MAX_GROUP_SIZE) {
    errors.push(`Group size cannot exceed ${VALIDATION.MAX_GROUP_SIZE}`);
  }
  
  if (errors.length > 0) {
    return res.status(400).json({ 
      error: 'Validation failed',
      errors 
    });
  }
  
  next();
}

/**
 * Validate maintenance report creation
 */
function validateReportCreation(req, res, next) {
  const { facility_id, title, description } = req.body;
  
  const errors = [];
  
  if (!facility_id) {
    errors.push('Facility ID is required');
  }
  
  if (!title || title.trim().length === 0) {
    errors.push('Title is required');
  }
  
  if (!description || description.trim().length === 0) {
    errors.push('Description is required');
  } else if (description.length > VALIDATION.MAX_DESCRIPTION_LENGTH) {
    errors.push(`Description cannot exceed ${VALIDATION.MAX_DESCRIPTION_LENGTH} characters`);
  }
  
  if (errors.length > 0) {
    return res.status(400).json({ 
      error: 'Validation failed',
      errors 
    });
  }
  
  next();
}

/**
 * Validate event creation data
 */
function validateEventCreation(req, res, next) {
  const { facility_id, title, description, start_time, end_time, all_day } = req.body;
  
  const errors = [];
  
  if (!facility_id) {
    errors.push('Facility ID is required');
  }
  
  if (!title || title.trim().length === 0) {
    errors.push('Title is required');
  }
  
  if (description === undefined || description === null) {
    errors.push('Description is required (can be empty string)');
  }
  
  if (!all_day) {
    if (!start_time) {
      errors.push('Start time is required for non-all-day events');
    } else {
      const start = new Date(start_time);
      if (isNaN(start.getTime())) {
        errors.push('Invalid start time format');
      }
    }
    
    if (!end_time) {
      errors.push('End time is required for non-all-day events');
    } else {
      const end = new Date(end_time);
      if (isNaN(end.getTime())) {
        errors.push('Invalid end time format');
      }
    }
    
    if (start_time && end_time) {
      const start = new Date(start_time);
      const end = new Date(end_time);
      
      if (end <= start) {
        errors.push('End time must be after start time');
      }
    }
  }
  
  if (errors.length > 0) {
    return res.status(400).json({ 
      error: 'Validation failed',
      errors 
    });
  }
  
  next();
}

/**
 * Validate facility creation data
 */
function validateFacilityCreation(req, res, next) {
  const { facility_name, facility_type, capacity } = req.body;
  
  const errors = [];
  
  if (!facility_name || facility_name.trim().length === 0) {
    errors.push('Facility name is required');
  }
  
  if (!facility_type || facility_type.trim().length === 0) {
    errors.push('Facility type is required');
  }
  
  if (!capacity || capacity < 1) {
    errors.push('Capacity must be at least 1');
  } else if (capacity > VALIDATION.MAX_GROUP_SIZE) {
    errors.push(`Capacity cannot exceed ${VALIDATION.MAX_GROUP_SIZE}`);
  }
  
  if (errors.length > 0) {
    return res.status(400).json({ 
      error: 'Validation failed',
      errors 
    });
  }
  
  next();
}

module.exports = {
  validateEmail,
  validatePhone,
  validateUserCreation,
  validateUserUpdate,
  validateBookingCreation,
  validateReportCreation,
  validateEventCreation,
  validateFacilityCreation
};