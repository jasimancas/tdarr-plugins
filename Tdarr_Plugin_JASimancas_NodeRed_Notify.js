const loadDefaultValues = require('../methods/loadDefaultValues');
/* eslint-disable linebreak-style */
module.exports.dependencies = [
  'request',
];

/* eslint no-plusplus: ["error", { "allowForLoopAfterthoughts": true }] */
const details = () => ({
  id: 'Tdarr_Plugin_JASimancas_NodeRed_Notify',
  Stage: 'Post-processing',
  Name: 'JASimancas - NodeRed WebSocket',
  Type: 'Any',
  Operation: 'Notification',
  Description: 'Connect Tdarr to NodeRed.',
  Version: '2.0',
  Tags: '3rd party,post-processing,configurable',

  Inputs: [{
    name: 'nodered_address',
    type: 'string',
    defaultValue: 'http://192.168.0.10',
    inputUI: {
      type: 'text',
    },
    tooltip: `
               Enter the IP address/URL for nodered. Must include http(s)://

               \\nExample:\\n
               http://192.168.0.10

               \\nExample:\\n
               https://subdomain.domain.tld`,
  },
  {
    name: 'nodered_port',
    type: 'string',
    defaultValue: '1880',
    inputUI: {
      type: 'text',
    },
    tooltip: `
               Enter the port nodered is using, default is 1880

               \\nExample:\\n
               1880`,
  },
  {
    name: 'nodered_socket_name',
    type: 'string',
    defaultValue: '/tdarr',
    inputUI: {
      type: 'text',
    },
    tooltip:  `
    Enter the socket name, default is /tdarr

    \\nExample:\\n
    /tdarr`,
  },
  ],
});

// eslint-disable-next-line no-unused-vars
const plugin = (file, librarySettings, inputs, otherArguments) => {
  // eslint-disable-next-line no-unused-vars,no-param-reassign
  inputs = loadDefaultValues(inputs, details);
  // eslint-disable-next-line global-require,import/no-unresolved,import/no-extraneous-dependencies
  const request = require('request');
  // Set up required variables.
  const ADDRESS = inputs.nodered_address;
  const PORT = inputs.nodered_port;
  const SOCKET = inputs.nodered_socket_name;


  let filepath = '';
  const response = {
    processFile: false,
    preset: '',
    container: `.${file.container}`,
    handBrakeMode: false,
    FFmpegMode: false,
    reQueueAfter: false,
    infoLog: '',
  };
  filepath = `${file.file.split('/').slice(0, -1).join('/')}/`;
  filepath = encodeURI(filepath);

  // Check if all inputs have been configured. If they haven't then exit plugin.
  if (
    inputs
    && (inputs.nodered_address === '' || inputs.nodered_port === '')
  ) {
    response.infoLog += '☒Plugin options have not been configured, please configure options. Skipping this plugin.  \n';
    response.processFile = false;
    return response;
  }

  // Set content of request/post.
  request.post({
    headers: {
      'content-type': 'application/json',
    },
    url: `${ADDRESS}:${PORT}${SOCKET}?dir=${filepath}`,
  },
  // eslint-disable-next-line no-unused-vars
  (error, res, body) => {
    if (error) {
      // eslint-disable-next-line no-console
      console.error(error);
    }
  });
  response.infoLog += `☑Notified NodeRed at ${ADDRESS}:${PORT}${SOCKET}. \n`;
  return response;
};

module.exports.details = details;
module.exports.plugin = plugin;
