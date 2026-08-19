function details() {
    return {
        id: 'Tdarr_Plugin_JADE_Clean_Metadata',
        Stage: 'Pre-processing',
        Name: 'JADE - Clean metadata tags',
        Type: 'video, audio, subtitles',
        Operation: 'Clean',
        Description: 'This plugin clean metadata like titles, chapters, etc. \n\n',
        Version: '1.0',
        Tags: 'pre-processing,ffmpeg,video,audio,subtitles,metadata,configurable',
        Inputs: [
            // Clean Title Metadata
            {
                name: 'Clean_Title_Metadata',
                type: 'string',
                defaultValue: 'true',
                inputUI: {
                    type: 'text',
                },
                tooltip: `Specify if chapters should be checked & cleaned. Optional.
                 \\nExample:\\n
                 true
  
                 \\nExample:\\n
                 false`,
            },
            // Clean Audio Metadata
            {
                name: 'Clean_Audio_Metadata',
                type: 'string',
                defaultValue: 'true',
                inputUI: {
                    type: 'text',
                },
                tooltip: `Specify if audio titles should be checked & cleaned. Optional.
               \\nExample:\\n
               true

               \\nExample:\\n
               false`,
            },
            // Clean Subtitles Metadata
            {
                name: 'Clean_Sub_Metadata',
                type: 'string',
                defaultValue: 'true',
                inputUI: {
                    type: 'text',
                },
                tooltip: `Specify if subtitle titles should be checked & cleaned. Optional.
               \\nExample:\\n
               true

               \\nExample:\\n
               false`,
            },
            // Clean Chapters
            {
                name: 'Clean_Chapters',
                type: 'string',
                defaultValue: 'true',
                inputUI: {
                    type: 'text',
                },
                tooltip: `Specify if chapters should be checked & cleaned. Optional.
                 \\nExample:\\n
                 true
  
                 \\nExample:\\n
                 false`,
            },
            // Clean Attachment
            {
                name: "Clean_Attachment",
                type: 'string',
                defaultValue: 'true',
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
    var videoIdx = 0;
    var audioIdx = 0;
    var subtitleIdx = 0;
    var attachmentIdx = 0;
    var convert = false;
    var delete_title_metadata = "false"
    var delete_audio_metadata = "false"
    var delete_sub_metadata = "false"
    var delete_chapters = "false"
    var delete_attachment = "false"

    // Check if file is a video. If it isn't then exit plugin.
    if (file.fileMedium !== 'video') {
        console.log('File is not video');
        response.infoLog += 'File is not video \n';
        response.processFile = false;
        return response;
    }

    if (inputs.Clean_Title_Metadata === "true") {
        delete_title_metadata = "true";
    }
    if (inputs.Clean_Audio_Metadata === "true") {
        delete_audio_metadata = "true";
    }
    if (inputs.Clean_Sub_Metadata === "true") {
        delete_sub_metadata = "true";
    }
    if (inputs.Clean_Chapters === "true") {
        delete_chapters = "true";
    }
    if (inputs.Clean_Attachment === "true") {
        delete_attachment = "true";
    }

    if (delete_title_metadata === "false"
        && delete_audio_metadata === "false"
        && delete_sub_metadata === "false"
        && delete_chapters === "false"
        && delete_attachment === "false") {
        response.infoLog += 'No settings have been input, skipping script. \n';
        response.processFile = false;
        return response;
    }

    // Limpiar el titulo de la pelicula
    if (file.meta.hasOwnProperty("Title") && delete_title_metadata === "true") {
        try {
            response.infoLog += `File have title. Removing Title \n`;
            metadataoutput += ' -metadata title= ';
            convert = true;
        } catch (err) { }
    }

    // Limpiar capitulos
    if (file.meta.hasOwnProperty("ChapterString") && delete_chapters === 'true') {
        try {
            response.infoLog += `File have chapters. Removing Chapters \n`;
            metadataoutput += ` -map_chapters "-1" `;
            convert = true;
        } catch (err) { }
    }

    for (let i = 0; i < file.ffProbeData.streams.length; i++) {
        try {
            // Check if stream is video
            if (file.ffProbeData.streams[i].codec_type.toLowerCase() === 'video') {
                try {
                    if ((file.ffProbeData.streams[i].codec_name === 'mjpeg' || file.ffProbeData.streams[i].codec_name === 'png')
                        && delete_attachment === "true") {
                        response.infoLog += `Track with ${file.ffProbeData.streams[i].codec_name} detected, removing stream v:${videoIdx} (${i}). \n`
                        ffmpegCommandInsert += `-map -v:${videoIdx} `;
                        convert = true;
                    }
                    if (!(typeof file.ffProbeData.streams[i].tags.title === 'undefined')
                        && !(file.ffProbeData.streams[i].codec_name === 'mjpeg' || file.ffProbeData.streams[i].codec_name === 'png')
                        && delete_title_metadata === "true") {
                        response.infoLog += `Removing title from video track ${videoIdx} (${i}). \n`;
                        metadataoutput += ` -metadata:s:v:${videoIdx} title= `;
                        convert = true;
                    }
                } catch (err) { }
            }
            // Check if stream is audio
            if (file.ffProbeData.streams[i].codec_type.toLowerCase() === 'audio') {
                try {
                    if (!(typeof file.ffProbeData.streams[i].tags.title === 'undefined')
                        && delete_audio_metadata === 'true') {
                        response.infoLog += `Removing title from audio track ${audioIdx} (${i}). \n`;
                        metadataoutput += ` -metadata:s:a:${audioIdx} title= `;
                        convert = true;
                    }
                } catch (err) { }
            }
            // Check if stream is subtitle
            if (file.ffProbeData.streams[i].codec_type.toLowerCase() === 'subtitle') {
                try {
                    if (!(typeof file.ffProbeData.streams[i].tags.title === 'undefined')
                        && delete_sub_metadata === "true") {
                        response.infoLog += `Removing title from subtitle track ${subtitleIdx} (${i}). \n`;
                        metadataoutput += ` -metadata:s:s:${subtitleIdx} title= `;
                        convert = true;
                    }
                } catch (err) { }
            }

            // Check if stream is attachment
            if (file.ffProbeData.streams[i].codec_type.toLowerCase() === "attachment" && delete_attachment === "true") {
                try {
                    response.infoLog += `Track with ${file.ffProbeData.streams[i].codec_name} detected, removing stream t:${attachmentIdx} (${i}). \n`
                    metadataoutput += `-map -t:${attachmentIdx} `;
                    convert = true;
                } catch (err) { }
            }
        } catch (err) { }

        if (file.ffProbeData.streams[i].codec_type.toLowerCase() === 'video') {
            videoIdx += 1;
        }
        if (file.ffProbeData.streams[i].codec_type.toLowerCase() === 'audio') {
            audioIdx += 1;
        }
        if (file.ffProbeData.streams[i].codec_type.toLowerCase() === 'subtitle') {
            subtitleIdx += 1;
        }
        if (file.ffProbeData.streams[i].codec_type.toLowerCase() === 'attachment') {
            attachmentIdx += 1;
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
        response.infoLog += "☑File doesn't contain subtitle tracks which are unwanted or that require tagging.\n";
        response.infoLog += `-------------------------- \n`;
    }
    return response;
}
module.exports.details = details;
module.exports.plugin = plugin;