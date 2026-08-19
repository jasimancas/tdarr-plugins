function details() {
    return {
        id: 'Tdarr_Plugin_JASimancas_Audio_to_EAC3',
        Stage: 'Pre-processing',
        Name: 'JASimancas - Audio to eac3',
        Type: 'Audio',
        Operation: 'Transcode',
        Description: 'This plugin convert audios to eac3 \n\n',
        Version: '2.0',
        Tags: 'pre-processing,ffmpeg,audio only',
    };
}

function plugin(file, librarySettings, inputs) {
    const response = {
        processFile: false,
        preset: '',
        container: `.${file.container}`,
        handBrakeMode: false,
        FFmpegMode: true,
        reQueueAfter: false,
        infoLog: '',
    };

    let ffmpegCommandInsert = '';
    let audioI = 0;
    let audioJ = 0;
    let convert = false;
    let audios = 0;
    let haveEAC3 = 0;

    // Check if file is a video. If it isn't then exit plugin.
    if (file.fileMedium !== 'video') {
        console.log('File is not video');
        response.infoLog += 'File is not video \n';
        response.processFile = false;
        return response;
    }

    //Streams de audio
    for (let i = 0; i < file.ffProbeData.streams.length; i++) {
        if (file.ffProbeData.streams[i].codec_type.toLowerCase() === 'audio') {
            const language = (file.ffProbeData.streams[i].tags && file.ffProbeData.streams[i].tags.language) || 'und';
            response.infoLog += `Track: ${i} - Index: ${file.ffProbeData.streams[i].index} - Codec: ${file.ffProbeData.streams[i].codec_name} (Channels: ${file.ffProbeData.streams[i].channels}) - Language = ${language} \n`;
            audios += 1;
        }
    }
    response.infoLog += `Audio Tracks: ${audios} \n`;

    // Go through each stream in the file.
    for (let i = 0; i < file.ffProbeData.streams.length; i++) {
        audioJ = 0;
        haveEAC3 = 0;
        try {
            if (file.ffProbeData.streams[i].codec_type.toLowerCase() === 'audio') {
                for (let j = 0; j < file.ffProbeData.streams.length; j++) {
                    if (file.ffProbeData.streams[j].codec_type.toLowerCase() === 'audio' && file.ffProbeData.streams[j].codec_name === "eac3") {
                        if (file.ffProbeData.streams[i].tags.language === file.ffProbeData.streams[j].tags.language) {
                            haveEAC3 = 1;
                        }
                    }
                }
                audioJ += 1;
                if (haveEAC3 == 0) {
                    ffmpegCommandInsert += ` -c:a:${audioI} eac3 `;
                    // Stereo 2.0 (2 Channels)
                    if (file.ffProbeData.streams[i].channels == 2) {
                        // AAC
                        // 000-127 -> 128
                        // 127-159 -> 160
                        // 159-191 -> 192
                        // 191-XXX -> 256
                        if (file.ffProbeData.streams[i].codec_name === "aac" && file.ffProbeData.streams[i].tags.hasOwnProperty("BPS")) {
                            if (parseInt(file.ffProbeData.streams[i].tags['BPS']) < 127000) {
                                ffmpegCommandInsert += `-b:a:${audioI} 128k `
                                response.infoLog += `Convert audio trakt ${file.ffProbeData.streams[i].index} from ${file.ffProbeData.streams[i].codec_name} ${(parseInt(file.ffProbeData.streams[i].tags['BPS'])) / 1000}k to eac3 128k \n`
                                convert = true
                            }
                            else if ((parseInt(file.ffProbeData.streams[i].tags['BPS']) > 127000)
                                && (parseInt(file.ffProbeData.streams[i].tags['BPS']) < 159000)) {
                                ffmpegCommandInsert += `-b:a:${audioI} 160k `
                                response.infoLog += `Convert audio trakt ${file.ffProbeData.streams[i].index} from ${file.ffProbeData.streams[i].codec_name} ${(parseInt(file.ffProbeData.streams[i].tags['BPS'])) / 1000}k to eac3 160k \n`
                                convert = true
                            }
                            else if ((parseInt(file.ffProbeData.streams[i].tags['BPS']) > 159000)
                                && (parseInt(file.ffProbeData.streams[i].tags['BPS']) < 191000)) {
                                ffmpegCommandInsert += `-b:a:${audioI} 192k `
                                response.infoLog += `Convert audio trakt ${file.ffProbeData.streams[i].index} from ${file.ffProbeData.streams[i].codec_name} ${(parseInt(file.ffProbeData.streams[i].tags['BPS'])) / 1000}k to eac3 192k \n`
                                convert = true
                            }
                            else {
                                ffmpegCommandInsert += `-b:a:${audioI} 256k `
                                response.infoLog += `Convert audio trakt ${file.ffProbeData.streams[i].index} from ${file.ffProbeData.streams[i].codec_name} ${(parseInt(file.ffProbeData.streams[i].tags['BPS'])) / 1000}k to eac3 256k \n`
                                convert = true
                            }
                        }
                        // AC3
                        // 000-255 -> 192
                        // 255-XXX -> 256
                        if (file.ffProbeData.streams[i].codec_name === "ac3") {
                            if (parseInt(file.ffProbeData.streams[i].bit_rate) < 255000) {
                                ffmpegCommandInsert += `-b:a:${audioI} 192k `
                                response.infoLog += `Convert audio trakt ${file.ffProbeData.streams[i].index} from ${file.ffProbeData.streams[i].codec_name} ${(parseInt(file.ffProbeData.streams[i].bit_rate)) / 1000}k to eac3 192k \n`
                                convert = true
                            }
                            else {
                                ffmpegCommandInsert += `-b:a:${audioI} 256k `
                                response.infoLog += `Convert audio trakt ${file.ffProbeData.streams[i].index} from ${file.ffProbeData.streams[i].codec_name} ${(parseInt(file.ffProbeData.streams[i].bit_rate)) / 1000}k to eac3 256k \n`
                                convert = true
                            }
                        }
                        // MP3
                        // 000-159 -> 128
                        // 159-191 -> 160
                        // 191-223 -> 192
                        // 223-XXX -> 256
                        if (file.ffProbeData.streams[i].codec_name === "mp3") {
                            if (parseInt(file.ffProbeData.streams[i].bit_rate) < 159000) {
                                ffmpegCommandInsert += `-b:a:${audioI} 128k `
                                response.infoLog += `Convert audio trakt ${file.ffProbeData.streams[i].index} from ${file.ffProbeData.streams[i].codec_name} ${(parseInt(file.ffProbeData.streams[i].bit_rate)) / 1000}k to eac3 128k \n`
                                convert = true
                            }
                            else if ((parseInt(file.ffProbeData.streams[i].bit_rate) > 159000)
                                && (parseInt(file.ffProbeData.streams[i].bit_rate) < 191000)) {
                                ffmpegCommandInsert += `-b:a:${audioI} 160k `
                                response.infoLog += `Convert audio trakt ${file.ffProbeData.streams[i].index} from ${file.ffProbeData.streams[i].codec_name} ${(parseInt(file.ffProbeData.streams[i].bit_rate)) / 1000}k to eac3 160k \n`
                                convert = true
                            }
                            else if ((parseInt(file.ffProbeData.streams[i].bit_rate) > 191000)
                                && (parseInt(file.ffProbeData.streams[i].bit_rate) < 223000)) {
                                ffmpegCommandInsert += `-b:a:${audioI} 192k `
                                response.infoLog += `Convert audio trakt ${file.ffProbeData.streams[i].index} from ${file.ffProbeData.streams[i].codec_name} ${(parseInt(file.ffProbeData.streams[i].bit_rate)) / 1000}k to eac3 192k \n`
                                convert = true
                            }
                            else {
                                ffmpegCommandInsert += `-b:a:${audioI} 256k `
                                response.infoLog += `Convert audio trakt ${file.ffProbeData.streams[i].index} from ${file.ffProbeData.streams[i].codec_name} ${(parseInt(file.ffProbeData.streams[i].bit_rate)) / 1000}k to eac3 256k \n`
                                convert = true
                            }
                        }

                    }
                    //5.1 (6 Channels)
                    if ((file.ffProbeData.streams[i].channels == 6) || (file.ffProbeData.streams[i].channels == 8)) {
                        // AAC
                        // 000-255 -> 256
                        // 255-319 -> 320
                        // 319-447 -> 448
                        // 447-XXX -> 640
                        if (file.ffProbeData.streams[i].codec_name === "aac" && file.ffProbeData.streams[i].tags.hasOwnProperty("BPS")) {
                            if (parseInt(file.ffProbeData.streams[i].tags['BPS']) < 255000) {
                                ffmpegCommandInsert += `-b:a:${audioI} 256k `
                                response.infoLog += `Convert audio trakt ${file.ffProbeData.streams[i].index} from ${file.ffProbeData.streams[i].codec_name} ${(parseInt(file.ffProbeData.streams[i].tags['BPS'])) / 1000}k to eac3 256k \n`
                                convert = true
                            }
                            else if ((parseInt(file.ffProbeData.streams[i].tags['BPS']) > 254000)
                                && (parseInt(file.ffProbeData.streams[i].tags['BPS']) < 319000)) {
                                ffmpegCommandInsert += `-b:a:${audioI} 320k `
                                response.infoLog += `Convert audio trakt ${file.ffProbeData.streams[i].index} from ${file.ffProbeData.streams[i].codec_name} ${(parseInt(file.ffProbeData.streams[i].tags['BPS'])) / 1000}k to eac3 320k \n`
                                convert = true
                            }
                            else if ((parseInt(file.ffProbeData.streams[i].tags['BPS']) > 319000)
                                && (parseInt(file.ffProbeData.streams[i].tags['BPS']) < 447000)) {
                                ffmpegCommandInsert += `-b:a:${audioI} 448k `
                                response.infoLog += `Convert audio trakt ${file.ffProbeData.streams[i].index} from ${file.ffProbeData.streams[i].codec_name} ${(parseInt(file.ffProbeData.streams[i].tags['BPS'])) / 1000}k to eac3 448k \n`
                                convert = true
                            }
                            else if ((parseInt(file.ffProbeData.streams[i].tags['BPS'])) > 447000) {
                                ffmpegCommandInsert += `-b:a:${audioI} 640k `
                                response.infoLog += `Convert audio trakt ${file.ffProbeData.streams[i].index} from ${file.ffProbeData.streams[i].codec_name} ${(parseInt(file.ffProbeData.streams[i].tags['BPS'])) / 1000}k to eac3 640k \n`
                                convert = true
                            }
                        }
                        // AC3
                        // 000-447 -> 256
                        // 447-639 -> 320
                        // 639-XXX -> 640
                        if (file.ffProbeData.streams[i].codec_name === "ac3") {
                            if (parseInt(file.ffProbeData.streams[i].bit_rate) < 447000) {
                                ffmpegCommandInsert += `-b:a:${audioI} 256k `
                                response.infoLog += `Convert audio trakt ${file.ffProbeData.streams[i].index} from ${file.ffProbeData.streams[i].codec_name} ${(parseInt(file.ffProbeData.streams[i].bit_rate)) / 1000}k to eac3 256k \n`
                                convert = true
                            }
                            else if ((parseInt(file.ffProbeData.streams[i].bit_rate) > 447000)
                                && (parseInt(file.ffProbeData.streams[i].bit_rate) < 639000)) {
                                ffmpegCommandInsert += `-b:a:${audioI} 320k `
                                response.infoLog += `Convert audio trakt ${file.ffProbeData.streams[i].index} from ${file.ffProbeData.streams[i].codec_name} ${(parseInt(file.ffProbeData.streams[i].bit_rate)) / 1000}k to eac3 320k \n`
                                convert = true
                            }
                            else {
                                ffmpegCommandInsert += `-b:a:${audioI} 640k `
                                response.infoLog += `Convert audio trakt ${file.ffProbeData.streams[i].index} from ${file.ffProbeData.streams[i].codec_name} ${(parseInt(file.ffProbeData.streams[i].bit_rate)) / 1000}k to eac3 640k \n`
                                convert = true
                            }
                        }
                        // DTS
                        // 000-1535 -> 320
                        // 1535-XXX -> 640
                        if (file.ffProbeData.streams[i].codec_name === "dts") {
                            if (parseInt(file.ffProbeData.streams[i].tags.BPS) < 1535000) {
                                ffmpegCommandInsert += `-b:a:${audioI} 320k `
                                response.infoLog += `Convert audio trakt ${file.ffProbeData.streams[i].index} from ${file.ffProbeData.streams[i].codec_name} ${(parseInt(file.ffProbeData.streams[i].tags.BPS)) / 1000}k to eac3 320k \n`
                                convert = true
                            }
                            else {
                                ffmpegCommandInsert += `-b:a:${audioI} 640k `
                                response.infoLog += `Convert audio trakt ${file.ffProbeData.streams[i].index} from ${file.ffProbeData.streams[i].codec_name} ${(parseInt(file.ffProbeData.streams[i].tags.BPS)) / 1000}k to eac3 640k \n`
                                convert = true
                            }
                        }

                    }
                }
            }
        } catch (err) { }
        if (file.ffProbeData.streams[i].codec_type.toLowerCase() === 'audio') {
            audioI += 1;
        }
    }

    if (convert === true) {
        response.processFile = true;
        response.preset = `, -map 0 -c:v copy -c:a copy ${ffmpegCommandInsert} -c:s copy -max_muxing_queue_size 9999`;
        response.container = `.${file.container}`;
        response.reQueueAfter = true;
    } else {
        response.processFile = false;
        response.infoLog += "File doesn't contain track to convert.\n";
        response.infoLog += `-------------------------- \n`;
    }
    return response;
}
module.exports.details = details;
module.exports.plugin = plugin;