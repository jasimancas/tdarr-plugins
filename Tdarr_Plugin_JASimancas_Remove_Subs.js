function details() {
    return {
        id: 'Tdarr_Plugin_JASimancas_Remove_Subs',
        Stage: 'Pre-processing',
        Name: 'JASimancas - Remove Subs',
        Type: 'Subtitle',
        Operation: 'Remove',
        Description: 'This plugin keeps tracks by language and removes tracks by codec. \n\n',
        Version: '2.0',
        Tags: 'subtitles,configurable',
        Inputs: [
            // Keep subtitle by language
            {
                name: 'Keep_Sub_Language',
                type: 'string',
                defaultValue: 'spa',
                inputUI: {
                    type: 'text',
                },
                tooltip: `Specify language tag/s here for the subtitle tracks you'd like to keep.
                    \\nMust follow ISO-639-2 3 letter format. https://en.wikipedia.org/wiki/List_of_ISO_639-2_codes
               \\nExample:\\n
               eng

               \\nExample:\\n
               eng,jpn`,
            },
            // Remove subtitle by codec
            {
                name: "Remove_Sub_Codec",
                type: 'string',
                defaultValue: 'hdmv_pgs_subtitle,dvd_subtitle',
                inputUI: {
                    type: 'text',
                },
                tooltip: `Specify key words here for subtitle tracks you'd like to have removed. Do not leave empty, enter a dummy value is not used yyy,zzz
                            \\nExample:\\n
                             hdmv_pgs_subtitle
                             \\nExample:\\n
                            hdmv_pgs_subtitle,dvd_subtitle`,
            },
        ],
    };
}

function plugin(file, librarySettings, inputs) {
    const response = {
        processFile: false,
        preset: '',
        container: `.${file.container}`,
        handBrakeMode: false,
        FFmpegMode: true,
        reQueueAfter: true,
        infoLog: '',
    };

    var ffmpegCommandInsert = '';
    var metadataoutput = '';
    var subtitleIdx = 0;
    var convert = false;
    var delete_sub_bylanguage = "false"
    var delete_sub_bycodec = "false"

    // Check if file is a video. If it isn't then exit plugin.
    if (file.fileMedium !== 'video') {
        console.log('File is not video');
        response.infoLog += 'File is not video \n';
        response.processFile = false;
        return response;
    }

    if (inputs.Keep_Sub_Language !== '') {
        delete_sub_bylanguage = "true";
        var sublanguage = inputs.Keep_Sub_Language.split(',');
    }
    if (inputs.Remove_Sub_Codec !== '') {
        delete_sub_bycodec = "true";
        var subcodec = inputs.Remove_Sub_Codec.split(",");
    }

    if (delete_sub_bylanguage === "false"
        && delete_sub_bycodec === "false") {
        response.infoLog += 'No settings have been input, skipping script.\n';
        response.processFile = false;
        return response;
    }

    for (let i = 0; i < file.ffProbeData.streams.length; i++) {
        try {
            // Check if stream is subtitle
            if (file.ffProbeData.streams[i].codec_type.toLowerCase() === 'subtitle') {
                if (delete_sub_bycodec === "true" && delete_sub_bylanguage === "true") {
                    if ((subcodec.indexOf(file.ffProbeData.streams[i].codec_name.toLowerCase()) > -1)
                        || (sublanguage.indexOf(file.ffProbeData.streams[i].tags.language.toLowerCase()) === -1)) {
                        response.infoLog += `Unwanted subtitle detected, deleting. Stream s:${subtitleIdx} (${i}) \n`;
                        ffmpegCommandInsert += `-map -0:s:${subtitleIdx} `;
                        convert = true;
                    }
                }
                if (delete_sub_bycodec === "false" && delete_sub_bylanguage === "true") {
                    if (sublanguage.indexOf(file.ffProbeData.streams[i].tags.language.toLowerCase()) === -1) {
                        response.infoLog += `Unwanted subtitle detected, deleting. Stream s:${subtitleIdx} (${i}) \n`;
                        ffmpegCommandInsert += `-map -0:s:${subtitleIdx} `;
                        convert = true;
                    }
                }
                if (delete_sub_bycodec === "true" && delete_sub_bylanguage === "false") {
                    if (subcodec.indexOf(file.ffProbeData.streams[i].codec_name.toLowerCase()) > -1) {
                        response.infoLog += `Unwanted codec detected, deleting. Stream s:${subtitleIdx} (${i}) \n`;
                        ffmpegCommandInsert += `-map -0:s:${subtitleIdx} `;
                        convert = true;
                    }
                }
            }
        } catch (err) { }
        if (file.ffProbeData.streams[i].codec_type.toLowerCase() === 'subtitle') {
            subtitleIdx += 1;
        }
    }

    // Convert file if convert variable is set to true.
    if (convert === true) {
        response.processFile = true;
        response.preset = `, -map 0 ${ffmpegCommandInsert} ${metadataoutput} -c copy -max_muxing_queue_size 9999`;
        response.container = `.${file.container}`;
        response.reQueueAfter = true;
    } else {
        response.processFile = false;
        response.infoLog += "☑File doesn't contain subtitle tracks which are unwanted.\n";
        response.infoLog += `-------------------------- \n`;
    }
    return response;
}
module.exports.details = details;
module.exports.plugin = plugin;