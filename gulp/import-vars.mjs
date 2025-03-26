// Based on the export of https://www.figma.com/community/plugin/1253571037276959291/variables2json

import fsImport from 'fs';
import path from 'path';
const fs = fsImport.promises;
let labelMaps = {};

export async function ImportVars(exportData, filePath) {
  let data;

  try {
    data = await fs.readFile(filePath, {
      encoding: 'utf8',
    });
  } catch (error) {
    console.error(error);
    return;
  }

  data = JSON.parse(data);

  const parsedData = exportData.map(
    ({
      name,
      paths,
      groupByPaths,
      modeMap,
      valueParse,
      labelParse,
      orderLabels,
      filterLabel,
      groupBy,
      filterMode,
    }) => {
      if (!Array.isArray(paths)) {
        paths = [paths];
      }

      if (groupByPaths) {
        const keys = Object.keys(groupByPaths);
        return keys.map((key) => {
          const filterLabelIn = (label) => label.startsWith(key);

          let paths = [];
          let groupItem = groupByPaths[key];

          if (typeof groupItem === 'string') {
            paths = [groupItem];
          } else if (!Array.isArray(groupItem)) {
            paths = groupItem.paths;

            if (typeof paths === 'string') {
              paths = [paths];
            }

            if (groupItem.filterLabel) {
              filterLabel = groupItem.filterLabel;
            }
          } else {
            paths = groupItem;
          }

          const collectionData = ParseCollection(data, name, {
            modeMap,
            valueParse,
            labelParse,
            filterLabel,
            groupBy,
            orderLabels,
            filterLabelIn,
            filterMode,
          });

          return {
            scssStr: toScssList(collectionData),
            jsonStr: toJSList(collectionData),
            paths,
          };
        });
      }

      const collectionData = ParseCollection(data, name, {
        modeMap,
        valueParse,
        labelParse,
        filterLabel,
        orderLabels,
        groupBy,
        filterMode,
      });

      return [
        {
          scssStr: toScssList(collectionData),
          jsonStr: toJSList(collectionData),
          paths,
        },
      ];
    },
  );

  Promise.all(
    parsedData.flat().map(({ scssStr, jsonStr, paths }) =>
      paths.map((path) => {
        if (path.includes('json')) {
          return createFile(path, jsonStr);
        }
        if (path.includes('scss')) {
          return createFile(path, scssStr);
        }
      }),
    ),
  ).then(() =>
    console.log('Successfully imported figma variables from: ' + filePath),
  );
}

function ParseCollection(
  data,
  collectionName,
  {
    modeMap,
    valueParse,
    labelParse,
    filterLabel,
    groupBy,
    filterLabelIn,
    filterMode,
    orderLabels,
  },
) {
  const collection = data.collections.find((el) => el.name === collectionName);

  if (groupBy) {
    const groupByMap = {};

    Object.keys(groupBy).forEach((groupName) => {
      groupBy[groupName].forEach((label) => {
        groupByMap[label] = groupName;
      });
    });

    groupBy = groupByMap;
  }

  return collection.modes.reduce((acc, mode) => {
    let modeName = modeNameParse(mode.name);

    if (filterMode && filterMode(modeName)) {
      return acc;
    }

    if (modeMap && modeMap[modeName]) {
      modeName = modeMap[modeName];
    }

    let grouped = mode.variables
      .filter((el) => {
        let group = groupName(el.name);

        if (!filterLabel) {
          return true;
        }

        return !filterLabel(group);
      })
      .filter((el) => {
        let group = groupName(el.name);

        if (!filterLabelIn) {
          return true;
        }

        return filterLabelIn(group);
      })
      .reduce((acc, el) => {
        let group = groupName(el.name);

        let name = itemName(el.name);
        let value = el.isAlias ? aliasName(el.value.name) : el.value;

        if (groupBy && groupBy[group]) {
          name = group;
          group = groupBy[group];
        }

        if (valueParse) {
          if (typeof value === 'object') {
            value = Object.keys(value)
              .filter((key) => {
                if (!filterLabel) {
                  return true;
                }

                return !filterLabel(key);
              })
              .reduce((acc, key) => {
                if (labelParse) {
                  key = labelParse(key);
                }

                acc[key] = valueParse(value[key], key, group);
                return acc;
              }, {});
          } else {
            value = valueParse(value, group);
          }
        }

        if (!name) {
          if (filterLabel && filterLabel(group)) {
            return acc;
          }

          if (labelParse) {
            let before = group;
            group = labelParse(group);
            labelMaps[before] = group;
          }

          acc[group] = value;
        } else {
          if (filterLabel && filterLabel(name)) {
            return acc;
          }

          if (labelParse) {
            let before = name;
            name = labelParse(name);
            labelMaps[before] = name;
          }

          // if (!acc[group]) {
          //     acc[group] = {}
          // }

          acc[group + '-' + name] = value;
          // acc[group][name] = value
        }

        return acc;
      }, {});

    if (orderLabels) {
      grouped = Object.keys(grouped)
        .sort(orderLabels)
        .reduce((acc, key) => {
          acc[key] = grouped[key];
          return acc;
        }, {});
    }

    acc[modeName] = grouped;

    return acc;
  }, {});
}

function modeNameParse(name) {
  return name.toLowerCase().replace(/\s/g, '-');
}

function groupName(name) {
  const split = name.split('/');

  if (split.length === 1) {
    return name;
  }

  return name
    .split('/')
    .slice(0, 2)
    .map((el) => el.toLowerCase())
    .join('-')
    .replace(/\s/g, '-');
}

function itemName(name) {
  const splitName = name.split('/');
  return splitName
    .slice(2)
    .map((el) => el.toLowerCase().replace(/\s/g, '-'))
    .join('-');
}

function aliasName(name) {
  const aliasNameSplit = name.split('/');
  name = aliasNameSplit
    .map((el) => el.toLowerCase().replace(/\s/g, '-'))
    .join('-');

  if (labelMaps[name]) {
    name = labelMaps[name];
  }

  return `var(--${name})`;
}

function toScssList(data) {
  const modes = Object.keys(data);

  const scssLists = modes.map((mode) => {
    let collections = Object.keys(data[mode]);

    collections = collections.map((collection) => {
      const valueKeys = Object.keys(data[mode][collection]);

      let values;

      let padd = padding(2);

      if (typeof data[mode][collection] === 'object') {
        values = valueKeys.reduce((acc, valueKey) => {
          let value = data[mode][collection][valueKey];
          value = stringifyValue(value, valueKey);

          acc += padding(4) + `'${valueKey}': ${value}` + ',\n';
          return acc;
        }, '');

        return `${padd}${collection}: (\n${values}${padd})`;
      } else {
        return `${padd}${collection}: ${data[mode][collection]}`;
      }
    });

    return `$${mode}: (\n${collections.join(',\n')}\n);`;
  });

  return scssLists.join('\n\n');
}

function stringifyValue(value) {
  return value; // ['#'].some((el) => value.toString().includes(el)) ? `'${value}'` : value
}

function padding(num) {
  return Array(num).fill(' ').join('');
}

async function createFile(filePath, str) {
  filePath = path.resolve(filePath);
  const dirname = path.dirname(filePath);

  return fs
    .mkdir(dirname, {
      recursive: true,
    })
    .then(() => fs.writeFile(filePath, str));
}

function toJSList(data) {
  return JSON.stringify(data, null, 2);
}
